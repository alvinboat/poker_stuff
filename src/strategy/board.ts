import { rankOf, suitOf, type Card } from "@/engine/cards";
import { Category, categoryOf, evaluate } from "@/engine/evaluate";
import { ALL_COMBOS } from "@/engine/ranges";

export interface BoardProfile {
  /** For each combination: share of other hands it currently beats, 0 to 1. */
  made: Float32Array;
  /** For each combination: rough chance of improving to a straight or flush. */
  draw: Float32Array;
  /** Blend of the two, used as an all-round strength measure. */
  power: Float32Array;
}

const cache = new Map<string, BoardProfile>();

/** Ranks every possible holding on this board. Results are cached. */
export function boardProfile(board: readonly Card[]): BoardProfile {
  const key = [...board].sort((a, b) => a - b).join();
  const hit = cache.get(key);
  if (hit) return hit;

  const onBoard = new Uint8Array(52);
  for (const c of board) onBoard[c] = 1;
  const ids: number[] = [];
  const scores = new Int32Array(1326);
  const cards = [0, 0, ...board];
  for (let i = 0; i < 1326; i++) {
    const [a, b] = ALL_COMBOS[i];
    if (onBoard[a] || onBoard[b]) continue;
    cards[0] = a;
    cards[1] = b;
    scores[i] = evaluate(cards);
    ids.push(i);
  }
  ids.sort((x, y) => scores[x] - scores[y]);

  const made = new Float32Array(1326);
  const draw = new Float32Array(1326);
  const power = new Float32Array(1326);
  for (let i = 0; i < ids.length; ) {
    let j = i;
    while (j < ids.length && scores[ids[j]] === scores[ids[i]]) j++;
    for (let k = i; k < j; k++) made[ids[k]] = (i + j) / 2 / ids.length;
    i = j;
  }
  const toCome = 5 - board.length;
  for (const id of ids) {
    if (toCome > 0) {
      const outs = drawOuts(ALL_COMBOS[id], board);
      draw[id] = Math.min(0.6, outs * (toCome === 2 ? 0.036 : 0.0215));
    }
    power[id] = made[id] + (1 - made[id]) * draw[id];
  }
  const profile = { made, draw, power };
  if (cache.size > 400) cache.delete(cache.keys().next().value!);
  cache.set(key, profile);
  return profile;
}

/** Cards that complete a flush or straight using at least one hole card. */
export function drawOuts(hole: readonly Card[], board: readonly Card[]): number {
  if (board.length >= 5) return 0;
  const all = [...hole, ...board];
  let boardMask = 0;
  let mask = 0;
  const suits = [0, 0, 0, 0];
  for (const c of all) {
    mask |= 1 << rankOf(c);
    suits[suitOf(c)]++;
  }
  for (const c of board) boardMask |= 1 << rankOf(c);
  let flushSuit = -1;
  for (let s = 0; s < 4; s++) if (suits[s] === 4 && hole.some((c) => suitOf(c) === s)) flushSuit = s;
  if (suits.some((n) => n >= 5) || hasStraight(mask)) return 0;

  let outs = flushSuit >= 0 ? 9 : 0;
  for (let r = 0; r < 13; r++) {
    const bit = 1 << r;
    if (mask & bit) continue;
    if (hasStraight(mask | bit) && !hasStraight(boardMask | bit)) outs += flushSuit >= 0 ? 3 : 4;
  }
  return outs;
}

function hasStraight(mask: number): boolean {
  const m = (mask << 1) | (mask >> 12);
  return (m & (m >> 1) & (m >> 2) & (m >> 3) & (m >> 4)) !== 0;
}

export interface Texture {
  paired: boolean;
  /** Most cards of one suit. */
  suited: number;
  /** 0 (dry) to 1 (very wet). */
  wetness: number;
}

export function textureOf(board: readonly Card[]): Texture {
  const ranks = board.map(rankOf);
  const suits = [0, 0, 0, 0];
  for (const c of board) suits[suitOf(c)]++;
  const suited = Math.max(...suits);
  const distinct = [...new Set(ranks)].sort((a, b) => a - b);
  // Pairs of ranks close enough to share a straight.
  let links = 0;
  for (let i = 0; i < distinct.length; i++)
    for (let j = i + 1; j < distinct.length; j++) if (distinct[j] - distinct[i] <= 2) links++;
  const wetness = Math.min(1, (suited >= 3 ? 0.5 : suited === 2 ? 0.3 : 0) + links * 0.2);
  return { paired: distinct.length < board.length, suited, wetness };
}

export const textureWord = (t: Texture) => (t.wetness >= 0.5 ? "wet" : t.wetness < 0.2 ? "dry" : "medium");

/** The hand in the words the lessons use. "Top pair" here has a weak kicker, and "strong" is one good pair. */
export type HandGroup = "nothing" | "small pair" | "middle pair" | "top pair" | "strong" | "very strong";

export function groupOf(hole: readonly Card[], board: readonly Card[]): HandGroup {
  const mine = categoryOf(evaluate([...hole, ...board]));
  const shared = board.length === 5 ? categoryOf(evaluate(board)) : [Category.HighCard, Category.Pair, Category.Trips, Category.Quads][most(board) - 1];
  const ranks = board.map(rankOf).sort((a, b) => b - a);
  const [a, b] = hole.map(rankOf);
  if (mine >= Category.Trips && mine > shared) return "very strong";
  if (mine === Category.TwoPair && a !== b && ranks.includes(a) && ranks.includes(b)) return "very strong";
  if (a === b) return a > ranks[0] ? "strong" : a > ranks[1] ? "middle pair" : "small pair";
  const paired = [a, b].filter((r) => ranks.includes(r));
  if (!paired.length) return "nothing";
  const best = Math.max(...paired);
  if (best === ranks[0]) return (best === a ? b : a) >= JACK ? "strong" : "top pair";
  return best >= ranks[1] ? "middle pair" : "small pair";
}
const JACK = 9;
/** The most cards of one rank on the board. */
const most = (board: readonly Card[]) => Math.max(1, ...board.map((c) => board.filter((d) => rankOf(d) === rankOf(c)).length));
