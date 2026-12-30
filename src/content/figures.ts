import { parseCards } from "@/engine/cards";
import { equityOf, equityVsRanges, hitChance, requiredEquity } from "@/engine/equity";
import { parseRange, rangeShare, weightsFrom } from "@/engine/ranges";
import { seededRng } from "@/engine/rng";
import type { Position } from "@/engine/table";
import { OPEN } from "@/strategy/charts";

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

/**
 * Numbers in lessons are written as {{name arguments}} and worked out here, so
 * none are typed in by hand.
 */
const FIGURES: Record<string, (args: string[]) => string> = {
  /** outs, unseen cards, cards to come */
  outs: (a) => pct(hitChance(...(nums(a, 3) as [number, number, number]))),
  hit: (a) => pct(hitChance(...(nums(a, 3) as [number, number, number]))),
  oneIn: (a) => String(Math.round(1 / hitChance(...(nums(a, 3) as [number, number, number])))),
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
  vsrange: ([mine, range]) => pct(equityVsRanges(parseCards(mine), [], [weightsFrom(parseRange(range), parseCards(mine))], 40_000, seededRng(5))),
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
