/** Balanced play on the flop against one opponent, worked out ahead of time by `scripts/solve-book.ts`. */
import { rankOf, suitOf, type Card } from "@/engine/cards";
import { boardOf, positionOf, type HandState } from "@/engine/table";
import { drawOuts, groupOf } from "@/strategy/board";
import flops from "./flops.json";

/** Kinds of hand on a flop, fine enough that each is mostly played one way. */
export const BOOK_GROUPS = ["nothing", "high cards", "inside draw", "small pair", "middle pair", "draw", "top pair", "strong", "very strong"] as const;
export type BookGroup = (typeof BOOK_GROUPS)[number];

export function bookGroup(hole: readonly Card[], board: readonly Card[]): BookGroup {
  const g = groupOf(hole, board);
  if (g !== "nothing" && g !== "small pair") return g;
  const outs = drawOuts(hole, board);
  if (outs >= 8) return "draw";
  if (g === "small pair") return g;
  if (outs >= 4) return "inside draw";
  const top = Math.max(...board.map(rankOf));
  return hole.every((c) => rankOf(c) > top) || hole.some((c) => rankOf(c) === 12) ? "high cards" : "nothing";
}

/** Where a flop sits among all flops, so that the ones that play alike are close together. */
export function flopFeatures(board: readonly Card[]): number[] {
  const [a, b, c] = board.slice(0, 3).map(rankOf).sort((x, y) => y - x);
  const ranks = new Set([a, b, c, ...(a === 12 ? [-1] : [])]);
  let straights = 0;
  for (let low = -1; low <= 8; low++) if ([0, 1, 2, 3, 4].filter((i) => ranks.has(low + i)).length >= 3) straights++;
  const suits = new Set(board.slice(0, 3).map(suitOf)).size;
  const paired = a === b || b === c;
  return [a + (a === 12 ? 2 : 0), b * 0.8, c * 0.5, suits === 3 ? 0 : suits === 2 ? 2.5 : 8, paired ? 7 : 0, a === c ? 7 : 0, straights * 1.3];
}

export const distance = (x: readonly number[], y: readonly number[]) => x.reduce((sum, v, i) => sum + Math.abs(v - y[i]), 0);

type Table = ([number, number] | null)[];
type Moment = "bet" | "small" | "big" | "smallRaised" | "bigRaised" | "stab" | "smallStab" | "bigStab";
export type Row = { kind: string; flop: string } & Partial<Record<Moment, Table>>;

const ROWS = (flops as unknown as Row[]).map((row) => ({
  row,
  at: flopFeatures([0, 2, 4].map((i) => "23456789TJQKA".indexOf(row.flop[i]) * 4 + "cdhs".indexOf(row.flop[i + 1]))),
}));

/** The sizes the book uses, as shares of the pot. */
export const BOOK_BETS = [0.33, 0.75];
export const BOOK_RAISE = 0.9;

/**
 * How balanced play splits each kind of hand here: [fold or check, call or small bet, raise or big bet].
 * Null when the book doesn't cover the spot.
 */
export function bookFor(s: HandState): ((hole: readonly Card[]) => readonly [number, number, number] | null) | null {
  if (s.street !== 1 || s.done) return null;
  const live = s.players.flatMap((p, i) => (p.folded ? [] : [i]));
  if (live.length !== 2) return null;
  const before = s.events.filter((e) => e.type === "action" && e.street === 0 && e.action === "raise") as { seat: number }[];
  const raiser = before.at(-1)?.seat;
  if (raiser === undefined || before.length > 2 || !live.includes(raiser)) return null;

  const n = s.players.length;
  const order = (i: number) => (i - s.setup.button - 1 + n) % n;
  const caller = live.find((i) => i !== raiser)!;
  const first = order(raiser) < order(caller);
  const acts = s.events.filter((e) => e.type === "action" && e.street === 1) as { action: string }[];
  const pot = s.players.reduce((sum, p) => sum + p.committed - p.bet, 0);
  const stack = Math.min(...live.map((i) => s.players[i].stack + s.players[i].bet));
  if (stack / pot < (before.length === 2 ? 2 : 5)) return null;

  // The caller checks to the raiser. If not, the book has nothing to say.
  const line = acts.map((a) => a.action);
  if (!first && line.length && line[0] !== "check") return null;
  const rest = first ? line : line.slice(1);
  if (!first && !line.length) return null;
  const size = (to: number) => (to <= 0.55 * pot ? "small" : to <= 1.2 * pot ? "big" : null);
  const bets = live.map((i) => s.players[i].bet);
  let moment: Moment | null = null;
  if (!rest.length) moment = "bet";
  else if (rest.length === 1 && rest[0] === "bet") moment = size(s.currentBet);
  else if (rest.length === 2 && rest[0] === "bet" && rest[1] === "raise" && s.currentBet < 5 * Math.min(...bets)) {
    const b = size(Math.min(...bets));
    moment = b && `${b}Raised`;
  } else if (first && rest.length === 1) moment = "stab";
  else if (first && rest.length === 2 && rest[1] === "bet") {
    const b = size(s.currentBet);
    moment = b && `${b}Stab`;
  }
  if (!moment) return null;

  const from = positionOf(raiser, s.setup.button, n);
  const kind = before.length === 2 ? (first ? "againFirst" : "again") : first ? "first" : from.startsWith("UTG") || from === "LJ" ? "early" : "late";
  const board = boardOf(s);
  const here = flopFeatures(board);
  const near = ROWS.filter((r) => r.row.kind === kind && r.row[moment]).map((r) => ({ table: r.row[moment]!, d: distance(r.at, here) })).sort((a, b) => a.d - b.d);
  if (!near.length) return null;

  const memo = new Map<BookGroup, readonly [number, number, number] | null>();
  return (hole) => {
    const group = bookGroup(hole, board);
    let split = memo.get(group);
    if (split === undefined) {
      // The three closest flops, the nearest counting most.
      const g = BOOK_GROUPS.indexOf(group);
      const found = near.filter((r) => r.table[g]).slice(0, 3);
      const weights = found.map((r) => 1 / (0.5 + r.d));
      const all = weights.reduce((a, b) => a + b, 0);
      const mean = (k: 0 | 1) => found.reduce((sum, r, i) => sum + (weights[i] / all) * r.table[g]![k], 0) / 100;
      split = found.length ? [Math.max(0, 1 - mean(0) - mean(1)), mean(0), mean(1)] : null;
      memo.set(group, split);
    }
    return split;
  };
}
