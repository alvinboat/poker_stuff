import { handClass } from "@/engine/ranges";
import { gaussian, type Rng } from "@/engine/rng";
import { boardOf, legalActions, potOf, type Action, type HandState } from "@/engine/table";
import { BOOK_BETS, BOOK_RAISE, bookFor } from "@/solver/book";
import { balancedPlay } from "@/solver/spot";
import { textureOf } from "@/strategy/board";
import { analyse, candidateRaises } from "@/strategy/ev";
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
  return s.street === 0 ? decidePreflop(s, t, read, rng) : decidePostflop(s, t, read, rng, samples);
}

function decidePreflop(s: HandState, t: Traits, read: TableRead, rng: Rng): Action {
  const seat = s.toAct;
  const legal = legalActions(s);
  const spot = preflopSpot(s, seat);
  const [a, b] = s.setup.holes[seat];
  const policy = preflopPolicy(handClass(a, b), spot, t, read.wildness(s));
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

/**
 * Sizes that suit the board. Good players decide whether to bet, and then pick one of these without
 * looking at their cards, so the amount gives nothing away. Others pick the size to fit their hand.
 */
function plannedSizes(s: HandState, rng: Rng): number[] {
  const legal = legalActions(s);
  const alone = s.players.filter((p) => !p.folded).length === 2;
  const shove = legal.maxTo - s.currentBet <= (potOf(s) + legal.callAmount) * 1.2 && rng() < 0.35;
  return shove ? [legal.maxTo] : candidateRaises(s,
    s.currentBet > 0 ? [0.6, 0.9]
    : s.street === 1 && alone && textureOf(boardOf(s)).wetness < 0.3 ? [0.33, 0.5]
    : s.street === 3 ? [0.33, 0.67, 1]
    : [0.5, 0.67, 0.9], false);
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
  return { type: "raise", to: action.to >= legal.maxTo ? legal.maxTo : Math.max(legal.minTo, Math.min(legal.maxTo, humanAmount(action.to))) };
}

/**
 * On the flop against one opponent, good players know how often balanced play bets, calls and raises
 * with each kind of hand. They start from that and lean toward whatever earns more against this opponent.
 */
function decideByBook(s: HandState, t: Traits, read: TableRead, rng: Rng, samples: number): Action | null {
  const shares = bookFor(s)?.(s.setup.holes[s.toAct]);
  if (!shares) return null;
  const legal = legalActions(s);
  const raises = candidateRaises(s, s.currentBet > 0 ? [BOOK_RAISE] : BOOK_BETS, false);
  if (raises.length !== (s.currentBet > 0 ? 1 : 2)) return null;
  const a = analyse(s, read, samples, rng, { attention: 0.15 + 0.85 * t.skill, raises });
  // Facing a bet: fold, call, raise. Otherwise: check, small bet, big bet.
  const best = Math.max(...a.options.map((o) => o.ev));
  const odds = a.options.map((o, i) => (shares[i] + 0.003) * Math.exp((o.ev - best) / (a.pot + a.toCall) / LEAN));
  const { action } = a.options[draw(odds, rng)];
  return action.type === "raise" ? { type: "raise", to: Math.max(legal.minTo, Math.min(legal.maxTo, humanAmount(action.to))) } : action;
}
/** How much extra value, as a share of the pot, it takes to pull a good player away from balanced play. */
const LEAN = 0.25;

/** Picks a position in the list, in proportion to the odds given. */
function draw(odds: readonly number[], rng: Rng): number {
  let roll = rng() * odds.reduce((x, y) => x + y, 0);
  const i = odds.findIndex((o) => (roll -= o) <= 0);
  return i < 0 ? odds.length - 1 : i;
}

function decidePostflop(s: HandState, t: Traits, read: TableRead, rng: Rng, samples: number): Action {
  const known = (t.balanced && decideBalanced(s, read, rng)) || (rng() < t.skill ** 2 && decideByBook(s, t, read, rng, samples));
  if (known) return known;
  const legal = legalActions(s);
  const pot = potOf(s);
  const sloppy = 1 - t.skill;
  const bb = s.setup.bigBlind;
  const planned = legal.canRaise && rng() < t.skill ** 2;
  const a = analyse(s, read, Math.round(samples * (0.5 + t.skill * 0.7)), rng, {
    attention: 0.15 + 0.85 * t.skill,
    raises: planned ? plannedSizes(s, rng) : undefined,
  });
  const scale = pot + a.toCall;
  const late = s.street >= 2;
  const wasCalling = hasOnlyCalled(s, s.toAct);
  const waits = actsBeforeRaiser(s, s.toAct);
  // Good players sometimes just check or call with their best hands, so that doing so never means weakness.
  const traps = s.street < 3 && a.made > 0.9 && rng() < 0.25 * t.skill ** 2;

  const weigh = a.options.map((o) => {
    let value = o.ev / scale;
    if (o.action.type === "call") {
      // Curiosity: weak players hate folding anything with a piece of the board or a draw.
      const price = a.toCall / bb;
      const curious = sloppy * 0.6 * (t.stickiness - 0.3) * (a.made > 0.35 || a.draw > 0.1 ? 1 : 0.35);
      value += curious * Math.exp(-price / 25);
      // Having called before, they want to see it through.
      if (wasCalling && a.made > 0.2) value += sloppy * 0.4 * (t.stickiness - 0.3);
      // With no pair and no draw, even they give up most of the time.
      if (a.made < 0.5 && a.draw < 0.1) value -= sloppy * (late ? 0.5 : 0.35);
      // But a big bet makes anyone think twice without a real hand.
      if (a.made < 0.93) value -= sloppy * 0.005 * Math.max(0, price - 8) * (1.3 - t.stickiness);
      // And few people pay off a bet of several times the pot. Better ones know it's often a bluff.
      const over = a.toCall / (pot - a.toCall) - 1.2;
      if (a.made < 0.93) value -= 0.22 * (1.6 - t.stickiness) * (1 - 0.7 * t.skill) * Math.max(0, Math.min(2.5, over));
    }
    if (o.action.type === "raise") {
      const size = (o.action.to - s.players[s.toAct].bet) / scale;
      value += sloppy * 0.6 * (t.aggression - 0.66);
      // Bluffing with air is a habit; so is not doing it.
      if (a.made < 0.5) value += sloppy * (late ? 0.9 * (t.bluff - 0.5) : 0.45 * (t.bluff - 0.4));
      // Casual players bet what feels like a lot of money, not a share of the pot.
      const cost = (o.action.to - s.players[s.toAct].bet) / bb;
      value -= sloppy * (1.2 - t.aggression) * 0.02 * Math.max(0, cost - 3) * (a.made > 0.95 ? 0.4 : 1);
      value -= sloppy * 0.45 * (1.2 - t.aggression) * Math.max(0, size - 0.3);
      // Medium hands like to get to a cheap showdown, and most bluffs are left alone after the flop.
      if (a.toCall === 0 && a.draw < 0.15 && a.made < 0.86) value -= a.made > 0.5 ? 0.1 : late ? 0.09 : 0.03 + 0.1 * sloppy;
      // Casual players seldom think of waiting with a strong hand. When they have it, they bet it.
      if (a.toCall === 0 && a.made >= 0.86) value += 0.22 * sloppy;
      // A monster facing a bet usually raises.
      if (a.toCall > 0 && a.made > 0.965) value += 0.12;
      if (traps) value -= 0.5;
      // Most players check to whoever raised last and let them bet.
      if (waits) value -= 0.3 * (1 - 0.6 * t.aggression);
      // Real players seldom raise the turn or river, or suddenly bet big after calling, without a very strong hand.
      if (a.toCall > 0 || (wasCalling && late && size > 0.6)) {
        const strong = late ? 0.94 : 0.93;
        const drawing = !late && a.draw > 0.25;
        if (a.made < strong) value -= drawing ? 0.12 * (1 - t.aggression) : (late ? 0.75 : 0.45) * (1 - 0.75 * t.bluff)
          // Bluff raises come from hands that can't win by calling. Good players know that.
          * (a.made < 0.5 ? 1 - 0.9 * t.skill ** 2 : 1 - 0.55 * t.skill);
      }
    }
    return value + gaussian(rng) * 0.2 * sloppy;
  });
  // How freely close options are mixed. Several sizes to choose from don't make a bet more likely.
  const heat = 0.022 + 0.08 * sloppy;
  const isRaise = (i: number) => a.options[i].action.type === "raise";
  const raises = weigh.filter((_, i) => isRaise(i));
  const average = raises.reduce((x, y) => x + y, 0) / raises.length;
  const values = weigh.map((v, i) => (planned && isRaise(i) ? average : v));
  const best = Math.max(...values);
  const odds = values.map((v, i) => Math.exp((v - best) / heat) / (isRaise(i) ? raises.length : 1));
  const action = a.options[draw(odds, rng)].action;
  if (action.type !== "raise" || action.to === legal.maxTo) return action;
  const to = humanAmount(action.to * (1 + gaussian(rng) * 0.12 * sloppy));
  return { type: "raise", to: Math.max(legal.minTo, Math.min(legal.maxTo, to)) };
}
