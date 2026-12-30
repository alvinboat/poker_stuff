/** Orders the 169 starting hands from strongest to weakest. */
import { RANKS } from "@/engine/cards";
import { ALL_CLASSES, combosInClass, type HandClass } from "@/engine/ranges";

/** Bill Chen's published starting-hand formula, before rounding. */
export function chenScore(h: HandClass): number {
  const hi = RANKS.indexOf(h[0]);
  const lo = RANKS.indexOf(h[1]);
  const value = (r: number) => (r === 12 ? 10 : r === 11 ? 8 : r === 10 ? 7 : r === 9 ? 6 : (r + 2) / 2);
  if (hi === lo) return Math.max(5, value(hi) * 2);
  const gap = hi - lo - 1;
  let score = value(hi) + (h[2] === "s" ? 2 : 0) - [0, 1, 2, 4, 5][Math.min(gap, 4)];
  if (gap <= 1 && hi < 10) score += 1;
  return score;
}

/** Share of all hands that are stronger than this one: 0 for aces, near 1 for the worst. */
export const HAND_PERCENTILE: Record<HandClass, number> = {};
{
  const order = [...ALL_CLASSES].sort((a, b) => {
    const tie = (h: HandClass) => RANKS.indexOf(h[0]) * 2 + RANKS.indexOf(h[1]);
    return chenScore(b) - chenScore(a) || tie(b) - tie(a);
  });
  let before = 0;
  for (const h of order) {
    HAND_PERCENTILE[h] = before / 1326;
    before += combosInClass(h);
  }
}
