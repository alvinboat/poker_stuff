import { parseCards } from "@/engine/cards";
import { equityOf, equityVsRanges, hitChance, requiredEquity } from "@/engine/equity";
import { ALL_COMBOS, parseRange, rangeShare, weightsFrom, type Weights } from "@/engine/ranges";
import { seededRng } from "@/engine/rng";
import type { Position } from "@/engine/table";
import { groupOf as handGroup } from "@/strategy/board";
import { groupOf, OPEN, VS_RAISE } from "@/strategy/charts";
import solved from "../../content/solved.json";

const pct = (x: number) => `${Math.round(x * 100)}%`;
const nums = (args: string[], n: number) => {
  const out = args.map(Number);
  if (out.length !== n || out.some((x) => !Number.isFinite(x))) throw new Error(`Expected ${n} numbers, got "${args.join(" ")}"`);
  return out;
};

/** Share of a normal distribution below z (Abramowitz and Stegun 26.2.17). */
function normalBelow(z: number): number {
  if (z < 0) return 1 - normalBelow(-z);
  const t = 1 / (1 + 0.2316419 * z);
  const tail = t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return 1 - (Math.exp((-z * z) / 2) / Math.sqrt(2 * Math.PI)) * tail;
}

/** What a raiser from `seat` and a big blind who calls can hold on this flop. */
function flopRanges(seat: string, flop: string): { board: number[]; raiser: Weights; caller: Weights } {
  const board = parseCards(flop);
  const from = seat as Position;
  return { board, raiser: weightsFrom(OPEN[from], board), caller: weightsFrom(VS_RAISE.BB[groupOf(from)].call, board) };
}
interface SolvedFlop { turn?: number; check: number; small: number; big: number; vsSmall: number[]; vsBig: number[]; groups: Record<string, number[]> }
const held = (w: Weights) => [...w.keys()].filter((i) => w[i] > 0);

/**
 * Numbers in lessons are written as {{name arguments}} and worked out here, so
 * none are typed in by hand.
 */
const FIGURES: Record<string, (args: string[]) => string> = {
  /** outs, unseen cards, cards to come */
  outs: (a) => pct(hitChance(...(nums(a, 3) as [number, number, number]))),
  /** Both of the next two cards have to help: cards that help now, then cards that help after that. */
  runner: (a) => { const [first, second] = nums(a, 2); return pct((first / 47) * (second / 46)); },
  /** How often a bet on the turn has to win at once when `outs` cards still save it: bet, pot, outs. */
  semi: (a) => { const [bet, pot, outs] = nums(a, 3); const hit = outs / 46; const called = hit * (pot + bet) - (1 - hit) * bet; return pct(Math.max(0, -called / (pot - called))); },
  hit: (a) => pct(hitChance(...(nums(a, 3) as [number, number, number]))),
  oneIn: (a) => String(Math.round(1 / hitChance(...(nums(a, 3) as [number, number, number])))),
  /** One in how many: ways it can happen, ways in all. */
  ways: (a) => { const [n, all] = nums(a, 2); return String(Math.round(all / n)); },
  /** pot before the call (including their bet), call */
  need: (a) => pct(requiredEquity(...(nums(a, 2) as [number, number]))),
  /** bet, pot before the bet */
  folds: (a) => { const [bet, pot] = nums(a, 2); return pct(bet / (bet + pot)); },
  /** How often someone is ahead after a number of hours: average per hour, typical swing per hour, hours. */
  ahead: (a) => { const [rate, swing, hours] = nums(a, 3); return pct(normalBelow((rate * Math.sqrt(hours)) / swing)); },
  power: (a) => { const [x, n] = nums(a, 2); return pct(x ** n); },
  /** Share of hands to open from a seat. */
  range: ([seat]) => pct(rangeShare(OPEN[seat as Position])),
  /** AhKd v QcQs, optionally "on" a board */
  equity: ([mine, , theirs, , board]) => pct(equityOf([parseCards(mine), parseCards(theirs)], parseCards(board ?? ""))[0]),
  /** A hand against a range, or against everything a seat raises with. */
  vsrange: ([mine, range]) => pct(equityVsRanges(parseCards(mine), [], [weightsFrom(OPEN[range as Position] ?? parseRange(range), parseCards(mine))], 40_000, seededRng(5))),
  /** How often the raiser's hands win on average if the cards just run out, against a big blind who called. */
  edge: ([seat, flop]) => {
    const { board, raiser, caller } = flopRanges(seat, flop);
    const rng = seededRng(3);
    const hands = held(raiser);
    return pct(hands.reduce((sum, i) => sum + equityVsRanges([...ALL_COMBOS[i]], board, [caller], 200, rng), 0) / hands.length);
  },
  /** Share of one side's hands that are two pair with both cards, or better. */
  strong: ([seat, flop, side]) => {
    const r = flopRanges(seat, flop);
    const hands = held(side === "caller" ? r.caller : r.raiser);
    return pct(hands.filter((i) => handGroup(ALL_COMBOS[i], r.board) === "very strong").length / hands.length);
  },
  /**
   * Balanced play on a flop after a raise from the button and a call from the big blind, from scripts/solve-flops.ts.
   * With "first", the raiser is in the cutoff, the caller on the button. With "re-raised", the button re-raised the cutoff.
   * What: bets, checks, small, big, folds (to a small bet), raises (a small bet), turn (how often the caller bets
   * the turn when both checked), or a group of hands such as middle-pair for how often it bets.
   */
  solved: ([flop, what, kind]) => {
    const r = (solved as unknown as Record<string, SolvedFlop>)[kind ? `${flop} ${kind}` : flop];
    if (!r) throw new Error(`No solution for ${flop}`);
    const group = r.groups[what.replaceAll("-", " ")];
    const x = { bets: 1 - r.check, checks: r.check, turn: r.turn, small: r.small, big: r.big, folds: r.vsSmall[0], raises: r.vsSmall[2] }[what] ?? (group && group[1] + group[2]);
    if (x === undefined) throw new Error(`Unknown figure "solved ${flop} ${what}"`);
    return pct(x);
  },
  /** Chance that at least one of n players holds a hand in the range. */
  anyof: ([range, n]) => pct(1 - (1 - rangeShare(parseRange(range))) ** Number(n)),
};

export function fillFigures(text: string): string {
  return text.replace(/\{\{(\w+) ([^}]*)\}\}/g, (_, name: string, args: string) => {
    const f = FIGURES[name];
    if (!f) throw new Error(`Unknown figure "${name}"`);
    return f(args.trim().split(/\s+/));
  });
}
