import { gaussian, pick, randomInt, shuffle, type Rng } from "@/engine/rng";
import type { Traits } from "@/strategy/preflop";
import type { Level } from "./levels";

export type Style = "rookie" | "station" | "nit" | "maniac" | "solid" | "loose";

export const STYLE_NAMES: Record<Style, string> = {
  rookie: "Beginner",
  station: "Calling station",
  nit: "Nit",
  maniac: "Maniac",
  solid: "Solid regular",
  loose: "Loose, aggressive regular",
};

const STYLE_TRAITS: Record<Style, Omit<Traits, "skill">> = {
  rookie: { looseness: 0.68, aggression: 0.16, bluff: 0.12, stickiness: 0.78 },
  station: { looseness: 0.52, aggression: 0.2, bluff: 0.08, stickiness: 0.88 },
  nit: { looseness: 0.15, aggression: 0.35, bluff: 0.05, stickiness: 0.25 },
  maniac: { looseness: 0.58, aggression: 0.88, bluff: 0.65, stickiness: 0.6 },
  solid: { looseness: 0.22, aggression: 0.6, bluff: 0.28, stickiness: 0.42 },
  loose: { looseness: 0.29, aggression: 0.72, bluff: 0.42, stickiness: 0.46 },
};

export interface Opponent {
  name: string;
  rating: number;
  style: Style;
  traits: Traits;
  /** How easily losing a big pot upsets this player, 0 to 1. */
  temper: number;
  /** Current upset, 0 to 1. Fades as hands go by. */
  tilt: number;
}

const NAMES = [
  "Gus", "Ruth", "Bao", "Ozzie", "Nell", "Stavros", "Inez", "Doc", "Winston", "Teddy", "Soledad", "Sully", "Mags", "Hal", "Tariq", "Lucille",
  "Fitz", "Pilar", "Bert", "Noreen", "Rafa", "Cliff", "Ingrid", "Moss", "Deb", "Kip", "Desmond", "Lou", "Yael", "Abe",
];

/** One of each kind of player turns up again and again in the course. They never sit in a mock game, where their names would give them away. */
export const CAST: Partial<Record<Style, string>> = { station: "Marge", nit: "Len", maniac: "Dutch", solid: "Faye" };

/** From this rating up, players work out balanced play on the turn and river. */
export const EXPERT = 1800;
export const skillFromRating = (rating: number) => Math.max(0, Math.min(1, (rating - 400) / 1400));
const unit = (x: number) => Math.max(0.02, Math.min(0.98, x));

/** How well each kind of player usually plays when met on a practice table, 0 to 1. */
const STYLE_SKILL: Record<Style, number> = { rookie: 0.08, station: 0.22, nit: 0.42, maniac: 0.25, solid: 0.7, loose: 0.75 };

/** Typical habits of one kind of player. */
export const styleTraits = (style: Style): Traits => ({ skill: STYLE_SKILL[style], ...STYLE_TRAITS[style] });

/** A clear example of one kind of player. */
export function createStyled(rng: Rng, style: Style, taken: readonly string[] = []): Opponent {
  return {
    name: pick(rng, NAMES.filter((n) => !taken.includes(n))),
    rating: Math.round(400 + STYLE_SKILL[style] * 1400),
    style, traits: styleTraits(style), temper: 0, tilt: 0,
  };
}

/** Whether someone is one of the level's few decent players. */
export const isDecent = (o: Opponent) => o.style === "solid" || o.style === "loose";

export function createOpponent(rng: Rng, level: Level, taken: readonly string[] = [], decent = false): Opponent {
  let [low, high] = level.rating;
  if (level.decent) {
    const line = high - (high - low) / 3;
    if (decent) low = line;
    else high = line;
  }
  const rating = Math.round(low + rng() * (high - low));
  const entries = Object.entries(level.styles) as [Style, number][];
  let roll = rng() * entries.reduce((a, [, w]) => a + w, 0);
  let style = entries[0][0];
  for (const [s, w] of entries) {
    style = s;
    roll -= w;
    if (roll <= 0) break;
  }
  if (level.decent && decent) style = "solid";
  const base = STYLE_TRAITS[style];
  const vary = (x: number, spread: number) => unit(x + gaussian(rng) * spread);
  return {
    name: pick(rng, NAMES.filter((n) => !taken.includes(n))),
    rating,
    // An expert who plays more hands than most is still a solid player, not a wild one.
    style: rating >= EXPERT ? "solid" : style,
    traits: {
      skill: skillFromRating(rating),
      looseness: vary(base.looseness, 0.05),
      aggression: vary(base.aggression, 0.07),
      bluff: vary(base.bluff, 0.06),
      stickiness: vary(base.stickiness, 0.07),
      ...(rating >= EXPERT && { balanced: true }),
    },
    temper: unit(0.35 + gaussian(rng) * 0.25 - skillFromRating(rating) * 0.25),
    tilt: 0,
  };
}

export function createTable(rng: Rng, level: Level, count: number): Opponent[] {
  const table: Opponent[] = [];
  const decent = level.decent ? level.decent[0] + randomInt(rng, level.decent[1] - level.decent[0] + 1) : 0;
  while (table.length < count) table.push(createOpponent(rng, level, table.map((o) => o.name), table.length < decent));
  return shuffle(rng, table);
}

/** Habits right now: an upset player gets looser, wilder and more careless. */
export function currentTraits(o: Opponent): Traits {
  const t = o.traits;
  const x = o.tilt;
  if (!x) return t;
  return {
    skill: t.skill * (1 - 0.6 * x),
    looseness: unit(t.looseness + 0.3 * x),
    aggression: unit(t.aggression + 0.3 * x),
    bluff: unit(t.bluff + 0.3 * x),
    stickiness: unit(t.stickiness + 0.25 * x),
  };
}

/** Updates a player's mood after a hand. `net` is in big blinds. */
export function updateMood(o: Opponent, net: number): void {
  o.tilt *= 0.82;
  if (net < -35) o.tilt = Math.min(1, o.tilt + o.temper * Math.min(1, -net / 90));
  if (o.tilt < 0.03) o.tilt = 0;
}
