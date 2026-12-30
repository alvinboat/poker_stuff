import type { LevelId } from "@/opponents/levels";
import curves from "./calibration.json";

/** One terrible decision shouldn't outweigh a hundred good ones. */
export const LOSS_CAP = 10;
export const MIN_HANDS = 30;
export const READY_HANDS = 500;
export const READY_RATING = 1200;
/** Ratings use this many recent hands. */
export const WINDOW = 500;

/** What the rating needs to remember about one graded hand. */
export interface RatedHand {
  level: LevelId;
  /** Big blinds given up across the hand, already capped per decision. */
  loss: number;
}

const CURVES = curves as unknown as Record<string, [number, number][]>;

/** The rating of a player who gives up this much per hand at this level. */
export function ratingForLoss(level: LevelId, loss: number): number {
  const curve = CURVES[level];
  const y = (l: number) => Math.log(l + 0.02);
  const x = y(Math.max(0, loss));
  if (curve.length === 1) return curve[0][0];
  // Between measured points interpolate; beyond them follow the nearest slope.
  let i = curve.findIndex(([, l]) => loss >= l);
  if (i < 0) i = curve.length - 1;
  i = Math.max(1, i);
  const [r0, l0] = curve[i - 1];
  const [r1, l1] = curve[i];
  const r = r0 + ((x - y(l0)) / (y(l1) - y(l0))) * (r1 - r0);
  return Math.max(300, Math.min(2000, r));
}

/** Skill rating from recent hands, or null when there are too few to say. */
export function ratingOf(hands: readonly RatedHand[]): number | null {
  const recent = hands.slice(-WINDOW);
  if (recent.length < MIN_HANDS) return null;
  let sum = 0;
  for (const level of [1, 2, 3, 4, 5] as const) {
    const here = recent.filter((h) => h.level === level);
    if (!here.length) continue;
    const average = here.reduce((a, h) => a + h.loss, 0) / here.length;
    sum += ratingForLoss(level, average) * here.length;
  }
  return Math.round(sum / recent.length);
}

export interface Readiness {
  ready: boolean;
  /** Rated hands at level 3 or higher, up to the number needed. */
  hands: number;
  rating: number | null;
}

/** Ready for the casino: above 1,200 across the last 500 rated hands at level 3 or higher. */
export function readiness(hands: readonly RatedHand[]): Readiness {
  const counted = hands.filter((h) => h.level >= 3).slice(-READY_HANDS);
  const rating = ratingOf(counted);
  return { ready: counted.length >= READY_HANDS && rating !== null && rating > READY_RATING, hands: counted.length, rating };
}
