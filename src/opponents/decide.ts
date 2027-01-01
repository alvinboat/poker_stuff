import { handClass } from "@/engine/ranges";
import { gaussian, type Rng } from "@/engine/rng";
import { legalActions, potOf, type Action, type HandState } from "@/engine/table";
import { balancedPlay } from "@/solver/spot";
import { analyse } from "@/strategy/ev";
import { preflopPolicy, preflopSpot, standardRaise, type Traits } from "@/strategy/preflop";
import { actsBeforeRaiser, hasOnlyCalled, type TableRead } from "@/strategy/read";

/** Rounds to amounts people actually bet. */
function humanAmount(x: number): number {
  if (x < 20) return Math.round(x);
  if (x < 100) return Math.round(x / 5) * 5;
  return Math.round(x / 10) * 10;
}

/** Picks an action for the player due to act. Uses only that player's own cards and public actions. */
export function decide(s: HandState, t: Traits, read: TableRead, rng: Rng, samples = 140): Action {
  return s.street === 0 ? decidePreflop(s, t, rng) : decidePostflop(s, t, read, rng, samples);
}

function decidePreflop(s: HandState, t: Traits, rng: Rng): Action {
  const seat = s.toAct;
  const legal = legalActions(s);
  const spot = preflopSpot(s, seat);
  const [a, b] = s.setup.holes[seat];
  const policy = preflopPolicy(handClass(a, b), spot, t);
  let roll = rng();
  const passive: Action = legal.canCheck ? { type: "check" } : { type: "call" };
  if ((roll -= policy.raise) < 0) {
    if (!legal.canRaise) return passive;
    // Weaker players choose odd sizes, and live games run bigger than online ones.
    const wobble = 1 + gaussian(rng) * (0.05 + 0.3 * (1 - t.skill));
    const liveBump = spot.kind === "open" ? 1 + 0.5 * (1 - t.skill) : 1;
    // Casual players raise to "about ten dollars" without adding for each caller already in.
    const usual = spot.kind === "limped" ? standardRaise({ ...spot, limpers: spot.limpers * t.skill }) : standardRaise(spot);
    let to = humanAmount(usual * s.setup.bigBlind * liveBump * Math.max(0.6, wobble));
    // Once a raise commits most of the stack, put it all in.
    if (to > legal.maxTo * 0.55) to = legal.maxTo;
    return { type: "raise", to: Math.max(legal.minTo, Math.min(legal.maxTo, to)) };
  }
  if ((roll -= policy.call) < 0 || legal.canCheck) return passive;
  return { type: "fold" };
}

/** Follows balanced play, including how often it mixes. */
function decideBalanced(s: HandState, read: TableRead, rng: Rng): Action | null {
  const play = balancedPlay(s, read);
  if (!play) return null;
  let roll = rng();
  const { action } = play.choices.find((c) => (roll -= c.share) < 0) ?? play.choices[play.choices.length - 1];
  if (action.type !== "raise") return action;
  const legal = legalActions(s);
  if (!legal.canRaise) return { type: legal.canCheck ? "check" : "call" };
  return { type: "raise", to: Math.max(legal.minTo, Math.min(legal.maxTo, action.to)) };
}

function decidePostflop(s: HandState, t: Traits, read: TableRead, rng: Rng, samples: number): Action {
  const balanced = t.balanced ? decideBalanced(s, read, rng) : null;
  if (balanced) return balanced;
  const legal = legalActions(s);
  const pot = potOf(s);
  const sloppy = 1 - t.skill;
  const bb = s.setup.bigBlind;
  const a = analyse(s, read, Math.round(samples * (0.5 + t.skill * 0.7)), rng, { attention: 0.15 + 0.85 * t.skill });
  const scale = pot + a.toCall;
  const late = s.street >= 2;
  const wasCalling = hasOnlyCalled(s, s.toAct);
  const waits = actsBeforeRaiser(s, s.toAct);

  const weigh = a.options.map((o) => {
    let value = o.ev / scale;
    if (o.action.type === "call") {
      // Curiosity: weak players hate folding anything with a piece of the board or a draw.
      const price = a.toCall / bb;
      const curious = sloppy * (0.42 * (t.stickiness - 0.3)) * (a.made > 0.45 || a.draw > 0.1 ? 1 : 0.35);
      value += curious * Math.exp(-price / 14);
      // But a big bet makes anyone think twice without a real hand.
      if (a.made < 0.93) value -= sloppy * 0.005 * Math.max(0, price - 8) * (1.3 - t.stickiness);
    }
    if (o.action.type === "raise") {
      const size = (o.action.to - s.players[s.toAct].bet) / scale;
      value += sloppy * 0.6 * (t.aggression - 0.66);
      // Bluffing with air is a habit; so is not doing it.
      if (a.made < 0.5) value += sloppy * 0.45 * (t.bluff - 0.4);
      // Casual players bet what feels like a lot of money, not a share of the pot.
      const cost = (o.action.to - s.players[s.toAct].bet) / bb;
      value -= sloppy * (1.2 - t.aggression) * 0.02 * Math.max(0, cost - 3) * (a.made > 0.95 ? 0.4 : 1);
      value -= sloppy * 0.45 * (1.2 - t.aggression) * Math.max(0, size - 0.3);
      // Medium hands like to get to a cheap showdown, and most bluffs are left alone after the flop.
      if (a.toCall === 0 && a.draw < 0.15 && a.made < 0.86) value -= a.made > 0.5 ? 0.1 : late ? 0.09 : 0.03;
      // A monster facing a bet usually raises.
      if (a.toCall > 0 && a.made > 0.965) value += 0.12;
      // Most players check to whoever raised last and let them bet.
      if (waits) value -= 0.3 * (1 - 0.6 * t.aggression);
      // Real players seldom raise the turn or river, or suddenly bet big after calling, without a very strong hand.
      if (a.toCall > 0 || (wasCalling && late && size > 0.6)) {
        const strong = late ? 0.94 : 0.93;
        const drawing = !late && a.draw > 0.25;
        if (a.made < strong) value -= drawing ? 0.12 * (1 - t.aggression) : (late ? 0.75 : 0.45) * (1 - 0.75 * t.bluff) * (1 - 0.55 * t.skill);
      }
    }
    return value + gaussian(rng) * 0.2 * sloppy;
  });
  const heat = 0.012 + 0.09 * sloppy;
  const best = Math.max(...weigh);
  const odds = weigh.map((v) => Math.exp((v - best) / heat));
  let roll = rng() * odds.reduce((x, y) => x + y, 0);
  let choice = a.options.length - 1;
  for (let i = 0; i < odds.length; i++) {
    roll -= odds[i];
    if (roll <= 0) {
      choice = i;
      break;
    }
  }
  const action = a.options[choice].action;
  if (action.type !== "raise" || action.to === legal.maxTo) return action;
  const to = humanAmount(action.to * (1 + gaussian(rng) * 0.12 * sloppy));
  return { type: "raise", to: Math.max(legal.minTo, Math.min(legal.maxTo, to)) };
}
