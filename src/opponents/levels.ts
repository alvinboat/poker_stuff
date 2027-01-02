import type { Rake } from "@/engine/table";
import type { Traits } from "@/strategy/preflop";
import type { Style } from "./profile";

export type LevelId = 1 | 2 | 3 | 4 | 5 | 6;

export interface Level {
  id: LevelId;
  name: string;
  blurb: string;
  rating: [number, number];
  help: { pot: boolean; bets: boolean; hand: boolean };
  hints: boolean;
  rake: Rake | null;
  /** How common each kind of player is. */
  styles: Partial<Record<Style, number>>;
  /** Fewest and most decent players among the opponents, rated in the top third of the level. */
  decent?: [number, number];
  /** What a typical player here does. Used to estimate ranges, since real habits are hidden. */
  typical: Traits;
}

const RAKE: Rake = { percent: 0.1, cap: 5 };

export const LEVELS: Level[] = [
  {
    id: 1, name: "First-timers", blurb: "Everyone calls, hardly anyone raises, and somebody asks whether a flush beats a straight.",
    rating: [400, 600], help: { pot: true, bets: true, hand: true },
    hints: true, rake: null,
    styles: { rookie: 5, station: 4, maniac: 0.5 },
    typical: { skill: 0.08, looseness: 0.6, aggression: 0.22, bluff: 0.16, stickiness: 0.81 },
  },
  {
    id: 2, name: "Home game", blurb: "Too many hands, odd bluffs, and a good time had by all.",
    rating: [600, 900], help: { pot: true, bets: true, hand: false },
    hints: true, rake: null,
    styles: { rookie: 2, station: 4, maniac: 2, nit: 1 },
    typical: { skill: 0.25, looseness: 0.46, aggression: 0.38, bluff: 0.23, stickiness: 0.72 },
  },
  {
    id: 3, name: "Mixed table", blurb: "Mostly weak players, and one or two who are watching you.",
    rating: [900, 1200], help: { pot: false, bets: true, hand: false },
    hints: true, rake: RAKE,
    styles: { station: 4, nit: 2, maniac: 1 },
    decent: [1, 2],
    typical: { skill: 0.46, looseness: 0.34, aggression: 0.42, bluff: 0.19, stickiness: 0.61 },
  },
  {
    id: 4, name: "Regulars", blurb: "Solid players with few easy mistakes. They notice yours.",
    rating: [1200, 1500], help: { pot: false, bets: false, hand: false },
    hints: false, rake: RAKE,
    styles: { solid: 5, nit: 2, loose: 2 },
    typical: { skill: 0.68, looseness: 0.24, aggression: 0.55, bluff: 0.28, stickiness: 0.4 },
  },
  {
    id: 5, name: "Tough table", blurb: "Strong, aggressive and hard to read. Nobody pays you off out of politeness.",
    rating: [1500, 1800], help: { pot: false, bets: false, hand: false },
    hints: false, rake: RAKE,
    styles: { solid: 3, loose: 3 },
    typical: { skill: 0.9, looseness: 0.23, aggression: 0.64, bluff: 0.36, stickiness: 0.45 },
  },
  {
    id: 6, name: "Experts", blurb: "Balanced play. They give almost nothing away, and would happily tell you so.",
    rating: [1800, 2100], help: { pot: false, bets: false, hand: false },
    hints: false, rake: RAKE,
    styles: { solid: 3, loose: 2 },
    typical: { skill: 1, looseness: 0.23, aggression: 0.64, bluff: 0.4, stickiness: 0.48, balanced: true },
  },
];

/** The level whose opponents play about as well as this rating. */
export const levelFor = (rating: number | null): Level => LEVELS.findLast((l) => rating !== null && rating >= l.rating[0]) ?? LEVELS[0];

export const levelById = (id: number): Level => {
  const level = LEVELS.find((l) => l.id === id);
  if (!level) throw new Error(`No level ${id}`);
  return level;
};
