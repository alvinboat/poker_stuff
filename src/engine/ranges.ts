import { RANKS, makeCard, rankOf, suitOf, type Card } from "./cards";

export type Combo = readonly [Card, Card];

/** All 1,326 two-card combinations, higher card first. */
export const ALL_COMBOS: Combo[] = [];
const INDEX = new Int16Array(52 * 52);
for (let a = 51; a > 0; a--) {
  for (let b = a - 1; b >= 0; b--) {
    INDEX[a * 52 + b] = INDEX[b * 52 + a] = ALL_COMBOS.length;
    ALL_COMBOS.push([a, b]);
  }
}
export const comboIndex = (a: Card, b: Card) => INDEX[a * 52 + b];

/** "AKs", "T9o", "77": the 169 distinct starting hands. */
export type HandClass = string;

export function handClass(a: Card, b: Card): HandClass {
  const [hi, lo] = rankOf(a) >= rankOf(b) ? [a, b] : [b, a];
  const name = RANKS[rankOf(hi)] + RANKS[rankOf(lo)];
  if (rankOf(hi) === rankOf(lo)) return name;
  return name + (suitOf(hi) === suitOf(lo) ? "s" : "o");
}

export const ALL_CLASSES: HandClass[] = [];
for (let r = 12; r >= 0; r--) {
  for (let c = 12; c >= 0; c--) {
    ALL_CLASSES.push(r === c ? RANKS[r] + RANKS[r] : r > c ? RANKS[r] + RANKS[c] + "s" : RANKS[c] + RANKS[r] + "o");
  }
}

export const combosInClass = (h: HandClass) => (h.length === 2 ? 6 : h[2] === "s" ? 4 : 12);
export const COMBO_CLASS: HandClass[] = ALL_COMBOS.map(([a, b]) => handClass(a, b));

/** Picks concrete cards for a hand class; `variant` rotates the suits. */
export function dealClass(h: HandClass, variant = 0): [Card, Card] {
  const s = variant % 4;
  const hi = RANKS.indexOf(h[0]);
  const lo = RANKS.indexOf(h[1]);
  const other = h[2] === "s" ? s : (s + 1 + (Math.floor(variant / 4) % 3)) % 4;
  return [makeCard(hi, s), makeCard(lo, other)];
}

/**
 * Parses standard range notation: "77+, A5s-A2s, KTs+, AJo+, T9s".
 * For unpaired hands, "+" raises the lower card up to just below the higher one.
 */
export function parseRange(text: string): Set<HandClass> {
  const out = new Set<HandClass>();
  for (const raw of text.split(",")) {
    const part = raw.trim();
    if (!part) continue;
    const m = /^([2-9TJQKA])([2-9TJQKA])([so]?)(?:(\+)|-([2-9TJQKA])([2-9TJQKA])\3)?$/.exec(part);
    if (!m) throw new Error(`Bad range: "${part}"`);
    const hi = RANKS.indexOf(m[1]);
    const lo = RANKS.indexOf(m[2]);
    const kind = m[3];
    if (hi === lo) {
      if (kind) throw new Error(`Bad range: "${part}"`);
      const end = m[4] ? 12 : m[5] ? RANKS.indexOf(m[5]) : hi;
      for (let r = Math.min(hi, end); r <= Math.max(hi, end); r++) out.add(RANKS[r] + RANKS[r]);
      continue;
    }
    if (hi < lo || (m[5] && m[5] !== m[1])) throw new Error(`Bad range: "${part}"`);
    const end = m[4] ? hi - 1 : m[6] ? RANKS.indexOf(m[6]) : lo;
    for (let r = Math.min(lo, end); r <= Math.max(lo, end); r++) {
      for (const k of kind ? [kind] : ["s", "o"]) out.add(RANKS[hi] + RANKS[r] + k);
    }
  }
  return out;
}

/** The share of all 1,326 combinations that a set of hands covers. */
export function rangeShare(hands: Iterable<HandClass>): number {
  let n = 0;
  for (const h of hands) n += combosInClass(h);
  return n / 1326;
}

/** A weight for each of the 1,326 combinations. */
export type Weights = Float32Array;

export function weightsFrom(hands: ReadonlySet<HandClass>, dead: readonly Card[] = []): Weights {
  const w = new Float32Array(1326);
  for (let i = 0; i < 1326; i++) if (hands.has(COMBO_CLASS[i])) w[i] = 1;
  return removeDead(w, dead);
}

export function removeDead(w: Weights, dead: readonly Card[]): Weights {
  for (const d of dead) {
    for (let c = 0; c < 52; c++) if (c !== d) w[comboIndex(c, d)] = 0;
  }
  return w;
}
