import { LEVELS, type LevelId } from "@/opponents/levels";
import curves from "./calibration.json";

/** One terrible decision shouldn't outweigh a hundred good ones. */
export const LOSS_CAP = 10;
export const MIN_HANDS = 30;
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
  return Math.max(300, Math.min(2200, r));
}

/** Skill rating from recent hands, or null when there are too few to say. */
export function ratingOf(hands: readonly RatedHand[]): number | null {
  const recent = hands.slice(-WINDOW);
  if (recent.length < MIN_HANDS) return null;
  let sum = 0;
  for (const { id: level } of LEVELS) {
    const here = recent.filter((h) => h.level === level);
    if (!here.length) continue;
    const average = here.reduce((a, h) => a + h.loss, 0) / here.length;
    sum += ratingForLoss(level, average) * here.length;
  }
  return Math.round(sum / recent.length);
}
