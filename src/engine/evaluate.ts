import { rankName, rankPlural, type Card } from "./cards";

export const CATEGORY_NAMES = [
  "high card", "one pair", "two pair", "three of a kind", "straight",
  "flush", "full house", "four of a kind", "straight flush",
] as const;

export enum Category {
  HighCard, Pair, TwoPair, Trips, Straight, Flush, FullHouse, Quads, StraightFlush,
}

/** STRAIGHT_HIGH[mask] = rank of the top card of the best straight in a 13-bit rank mask, or -1. */
const STRAIGHT_HIGH = new Int8Array(8192).fill(-1);
for (let mask = 0; mask < 8192; mask++) {
  for (let high = 12; high >= 3; high--) {
    // The wheel (A2345) uses the ace as the low card.
    const need = high === 3 ? 0b1000000001111 : 0b11111 << (high - 4);
    if ((mask & need) === need) {
      STRAIGHT_HIGH[mask] = high;
      break;
    }
  }
}

/** TOP5[mask] = the mask's best five ranks packed four bits each, highest first. */
const TOP5 = new Int32Array(8192);
for (let mask = 0; mask < 8192; mask++) {
  let packed = 0;
  let n = 0;
  for (let r = 12; r >= 0 && n < 5; r--) {
    if (mask & (1 << r)) {
      packed = (packed << 4) | r;
      n++;
    }
  }
  TOP5[mask] = packed << (4 * (5 - n));
}

const highBit = (mask: number) => 31 - Math.clz32(mask);
const score = (category: number, kickers: number) => (category << 20) | kickers;

/**
 * Scores the best five-card hand among 5 to 7 cards (fewer also works, for
 * describing a hand before the flop). Higher is better and equal scores tie.
 */
export function evaluate(cards: readonly Card[]): number {
  let s0 = 0, s1 = 0, s2 = 0, s3 = 0;
  // Bit r is set in `once` when rank r appears at least once, and so on.
  let once = 0, twice = 0, thrice = 0, four = 0;
  for (let i = 0; i < cards.length; i++) {
    const c = cards[i];
    const bit = 1 << (c >> 2);
    four |= thrice & bit;
    thrice |= twice & bit;
    twice |= once & bit;
    once |= bit;
    switch (c & 3) {
      case 0: s0 |= bit; break;
      case 1: s1 |= bit; break;
      case 2: s2 |= bit; break;
      default: s3 |= bit;
    }
  }

  let flush = 0;
  if (cards.length >= 5) {
    if (popcount(s0) >= 5) flush = s0;
    else if (popcount(s1) >= 5) flush = s1;
    else if (popcount(s2) >= 5) flush = s2;
    else if (popcount(s3) >= 5) flush = s3;
  }
  if (flush) {
    const high = STRAIGHT_HIGH[flush];
    if (high >= 0) return score(Category.StraightFlush, high << 16);
  }
  if (four) {
    const q = highBit(four);
    const rest = once & ~(1 << q);
    return score(Category.Quads, (q << 16) | (rest ? highBit(rest) << 12 : 0));
  }
  if (thrice) {
    const t = highBit(thrice);
    const pairs = twice & ~(1 << t);
    if (pairs) return score(Category.FullHouse, (t << 16) | (highBit(pairs) << 12));
  }
  if (flush) return score(Category.Flush, TOP5[flush]);
  const straight = STRAIGHT_HIGH[once];
  if (straight >= 0) return score(Category.Straight, straight << 16);
  if (thrice) {
    const t = highBit(thrice);
    return score(Category.Trips, (t << 16) | ((TOP5[once & ~(1 << t)] >> 12) << 8));
  }
  if (twice) {
    const p1 = highBit(twice);
    const others = twice & ~(1 << p1);
    if (others) {
      const p2 = highBit(others);
      const rest = once & ~(1 << p1) & ~(1 << p2);
      return score(Category.TwoPair, (p1 << 16) | (p2 << 12) | (rest ? highBit(rest) << 8 : 0));
    }
    return score(Category.Pair, (p1 << 16) | ((TOP5[once & ~(1 << p1)] >> 8) << 4));
  }
  return score(Category.HighCard, TOP5[once]);
}

function popcount(x: number): number {
  x -= (x >> 1) & 0x5555;
  x = (x & 0x3333) + ((x >> 2) & 0x3333);
  x = (x + (x >> 4)) & 0x0f0f;
  return (x + (x >> 8)) & 0x1f;
}

export const categoryOf = (s: number): Category => s >> 20;
const kicker = (s: number, i: number) => (s >> (16 - 4 * i)) & 15;

/** "two pair, kings and sixes" */
export function describeScore(s: number): string {
  const a = kicker(s, 0);
  const b = kicker(s, 1);
  switch (categoryOf(s)) {
    case Category.StraightFlush: return a === 12 ? "a royal flush" : `a straight flush, ${rankName(a)} high`;
    case Category.Quads: return `four ${rankPlural(a)}`;
    case Category.FullHouse: return `a full house, ${rankPlural(a)} full of ${rankPlural(b)}`;
    case Category.Flush: return `a flush, ${rankName(a)} high`;
    case Category.Straight: return `a straight, ${rankName(a)} high`;
    case Category.Trips: return `three ${rankPlural(a)}`;
    case Category.TwoPair: return `two pair, ${rankPlural(a)} and ${rankPlural(b)}`;
    case Category.Pair: return `a pair of ${rankPlural(a)}`;
    default: return `${rankName(a)} high`;
  }
}
export const describeHand = (cards: readonly Card[]) => describeScore(evaluate(cards));

/** What someone's own cards make, to follow "You have". Says so when it's all on the board. */
export function describeHolding(hole: readonly Card[], board: readonly Card[]): string {
  const s = evaluate([...hole, ...board]);
  const top = kicker(s, 0);
  if (hole.some((c) => c >> 2 === top) || categoryOf(s) > Category.Pair) return describeScore(s);
  return categoryOf(s) === Category.Pair ? `only the pair of ${rankPlural(top)} on the board` : `nothing${board.length < 5 ? " yet" : ""}. The ${rankName(top)} is on the board`;
}
