import { handClass } from "@/engine/ranges";
import { gaussian, type Rng } from "@/engine/rng";
import { legalActions, potOf, type Action, type HandState } from "@/engine/table";
import { analyse } from "@/strategy/ev";
import { preflopPolicy, preflopSpot, standardRaise, type Traits } from "@/strategy/preflop";
import type { TableRead } from "@/strategy/read";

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
    let to = humanAmount(standardRaise(spot) * s.setup.bigBlind * liveBump * Math.max(0.6, wobble));
    // Once a raise commits a third of the stack, put it all in.
    if (to > legal.maxTo * 0.38) to = legal.maxTo;
    return { type: "raise", to: Math.max(legal.minTo, Math.min(legal.maxTo, to)) };
  }
  if ((roll -= policy.call) < 0 || legal.canCheck) return passive;
  return { type: "fold" };
}

function decidePostflop(s: HandState, t: Traits, read: TableRead, rng: Rng, samples: number): Action {
  const legal = legalActions(s);
  const pot = potOf(s);
  const sloppy = 1 - t.skill;
  const a = analyse(s, read, Math.round(samples * (0.5 + t.skill * 0.7)), rng, { attention: 0.15 + 0.85 * t.skill });
  const scale = pot + a.toCall;

  const weigh = a.options.map((o) => {
    let value = o.ev / scale;
    if (o.action.type === "call") {
      // Curiosity: weak players hate folding anything with a piece of the board or a draw.
      value += sloppy * (0.42 * (t.stickiness - 0.3)) * (a.made > 0.45 || a.draw > 0.1 ? 1 : 0.35);
    }
    if (o.action.type === "raise") {
      const size = (o.action.to - s.players[s.toAct].bet) / scale;
      value += sloppy * 0.6 * (t.aggression - 0.66);
      // Bluffing with air is a habit; so is not doing it.
      if (a.made < 0.5) value += sloppy * 0.45 * (t.bluff - 0.4);
      value -= sloppy * 0.45 * (1.2 - t.aggression) * Math.max(0, size - 0.3);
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
