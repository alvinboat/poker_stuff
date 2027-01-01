/** Connects the solver to a real hand: who can hold what comes from the public betting. */
import { comboIndex, type Weights } from "@/engine/ranges";
import { seededRng } from "@/engine/rng";
import { boardOf, type Action, type HandState } from "@/engine/table";
import type { TableRead } from "@/strategy/read";
import { Solution, type Choice, type Menu, type Side } from "./solve";

/** Few sizes, so an answer takes a fraction of a second. */
const MENU: Menu = { bets: [[0.33, 0.75], [0.33, 0.75], [0.5, 1]], raises: [1], most: 3 };
const QUICK: Menu = { bets: [[0.6], [0.7], [0.75]], raises: [1], most: 2 };

export interface Balanced {
  choices: { action: Action; share: number; ev: number }[];
  solution: Solution;
}

/** True when balanced play can be worked out here: one opponent left, and at most one card to come. */
export const canSolve = (s: HandState) => !s.done && s.street >= 2 && s.players.filter((p) => !p.folded).length === 2;

/** How hard to look: rounds of learning on the turn and on the river, and how many river cards to try from the turn. */
export const FAST = { turn: 30, river: 80, cards: 13 };
export const CAREFUL = { turn: 60, river: 100, cards: 24 };

/** Balanced play for the hand due to act, or for `hole` if given. Null when the spot can't be solved. */
export function balancedPlay(s: HandState, read: TableRead, effort = FAST, hole = s.setup.holes[s.toAct]): Balanced | null {
  if (!canSolve(s)) return null;
  const me = s.toAct;
  const n = s.players.length;
  const order = (i: number) => (i - s.setup.button - 1 + n) % n;
  const seats = s.players.flatMap((p, i) => (p.folded ? [] : [i])).sort((a, b) => order(a) - order(b)) as [number, number];
  const side = seats.indexOf(me) as Side;
  const board = boardOf(s);
  const range = (seat: number): Weights => read.rangeFor(seat, board);
  const ranges: [Weights, Weights] = [range(seats[0]), range(seats[1])];
  // The learner can turn up with a hand nobody would expect. Keep it in the range so it gets an answer.
  const mine = comboIndex(hole[0], hole[1]);
  const own = ranges[side];
  own[mine] = Math.max(own[mine], own.reduce((a, x) => Math.max(a, x), 0) * 0.05);

  const live = seats.map((i) => s.players[i]);
  const stack = Math.min(...live.map((p) => p.stack + p.bet));
  const bets = live.map((p) => Math.min(p.bet, stack)) as [number, number];
  const pot = s.players.reduce((a, p) => a + p.committed, 0) - live[0].bet - live[1].bet;
  if (stack <= 0) return null;
  const raises = s.events.filter((e) => e.type === "action" && e.street === s.street && (e.action === "bet" || e.action === "raise")).length;
  const facing = { toAct: side, bets, raises };
  const turn = s.street === 2;
  const solution = new Solution({ board, pot, stack, ranges, menu: turn ? QUICK : MENU, facing, rake: s.setup.rake, hole }, seededRng(board.reduce((a, c) => a * 53 + c, 1) >>> 0), turn ? effort.cards : Infinity).run(turn ? effort.turn : effort.river);
  const choices = solution.choices().get(mine);
  if (!choices) return null;
  return { solution, choices: choices.map((c: Choice) => ({ action: toAction(c, s), share: c.share, ev: c.ev })) };
}

const toAction = ({ act }: Choice, s: HandState): Action =>
  act.type === "raise" ? { type: "raise", to: Math.round(act.to) } : { type: act.type === "call" && s.currentBet === s.players[s.toAct].bet ? "check" : act.type };
