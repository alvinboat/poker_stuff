import { LEVELS, type LevelId } from "@/opponents/levels";
import type { Decision } from "./grade";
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
  /** Whether the learner chose to put money in before the flop. Missing for hands saved by older versions. */
  played?: boolean;
}

export const rateHand = (level: LevelId, decisions: readonly Decision[]): RatedHand => ({
  level,
  loss: decisions.reduce((a, d) => a + Math.min(LOSS_CAP, d.loss), 0),
  played: decisions.some((d) => d.street === 0 && d.action.type !== "fold" && d.action.type !== "check"),
});

/** Passing on a hand that nobody would play is right, but anyone can do it. It doesn't count toward a day's aim. */
export const isEasyPass = (d: Decision) => d.street === 0 && d.verdict === "good" && (d.action.type === "fold" || d.action.type === "check");

/**
 * Folding everything loses slowly enough to look like decent play. With fewer hands played than this,
 * there's nothing to rate. Even the tightest sound player enters twice as many.
 */
const LEAST_PLAYED = 0.05;
export function hardlyPlays(hands: readonly RatedHand[]): boolean {
  const known = hands.slice(-WINDOW).filter((h) => h.played !== undefined);
  return known.length >= MIN_HANDS && known.filter((h) => h.played).length < LEAST_PLAYED * known.length;
}

const CURVES = curves as unknown as Record<string, [number, number][]>;

const TOP = 2200;

/** The rating of a player who gives up this much per hand at this level. */
export function ratingForLoss(level: LevelId, loss: number): number {
  // Giving up nothing at all is the top of the scale.
  const curve = [...CURVES[level], [TOP, 0]];
  const y = (l: number) => Math.log(l + 0.02);
  const x = y(Math.max(0, loss));
  // Between measured points interpolate; below the weakest follow the nearest slope.
  const i = Math.max(1, curve.findIndex(([, l]) => Math.max(0, loss) >= l));
  const [r0, l0] = curve[i - 1];
  const [r1, l1] = curve[i];
  const r = r0 + ((x - y(l0)) / (y(l1) - y(l0))) * (r1 - r0);
  return Math.max(300, Math.min(TOP, r));
}

/** Skill rating from recent hands, or null when there are too few to say, or nearly all were folded. */
export function ratingOf(hands: readonly RatedHand[]): number | null {
  const recent = hands.slice(-WINDOW);
  if (recent.length < MIN_HANDS || hardlyPlays(recent)) return null;
  let sum = 0;
  for (const { id: level } of LEVELS) {
    const here = recent.filter((h) => h.level === level);
    if (!here.length) continue;
    const average = here.reduce((a, h) => a + h.loss, 0) / here.length;
    sum += ratingForLoss(level, average) * here.length;
  }
  return Math.round(sum / recent.length);
}
