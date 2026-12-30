import { deckWithout, type Card } from "./cards";
import { evaluate } from "./evaluate";
import { ALL_COMBOS, type Weights } from "./ranges";
import { randomInt, seededRng, type Rng } from "./rng";

/** Exact equity for each hand (ties split), or a large sample when there are too many boards. */
export function equityOf(hands: readonly (readonly Card[])[], board: readonly Card[] = []): number[] {
  const deck = deckWithout([...hands.flat(), ...board]);
  const missing = 5 - board.length;
  const totals = hands.map(() => 0);
  let runs = 0;
  const cards = hands.map((h) => [...h, ...board, 0, 0, 0, 0, 0].slice(0, 7));

  const settle = () => {
    let best = -1;
    let ties = 0;
    const scores = cards.map(evaluate);
    for (const s of scores) {
      if (s > best) {
        best = s;
        ties = 1;
      } else if (s === best) ties++;
    }
    scores.forEach((s, i) => {
      if (s === best) totals[i] += 1 / ties;
    });
    runs++;
  };
  const setSlot = (slot: number, card: Card) => {
    for (const c of cards) c[2 + board.length + slot] = card;
  };

  if (missing <= 2) {
    const walk = (slot: number, from: number) => {
      if (slot === missing) return settle();
      for (let i = from; i < deck.length; i++) {
        setSlot(slot, deck[i]);
        walk(slot + 1, i + 1);
      }
    };
    walk(0, 0);
  } else {
    const rng = seededRng(20261229);
    for (let n = 0; n < 40_000; n++) {
      for (let slot = 0; slot < missing; slot++) {
        const j = slot + randomInt(rng, deck.length - slot);
        [deck[slot], deck[j]] = [deck[j], deck[slot]];
        setSlot(slot, deck[slot]);
      }
      settle();
    }
  }
  return totals.map((t) => t / runs);
}

/** Draws combinations from a weighted range in constant-ish time. */
export class RangeSampler {
  private readonly cumulative: Float64Array;
  private readonly ids: Int16Array;
  readonly total: number;

  constructor(weights: Weights) {
    const ids: number[] = [];
    const cum: number[] = [];
    let sum = 0;
    for (let i = 0; i < 1326; i++) {
      if (weights[i] > 0) {
        sum += weights[i];
        ids.push(i);
        cum.push(sum);
      }
    }
    this.ids = Int16Array.from(ids);
    this.cumulative = Float64Array.from(cum);
    this.total = sum;
  }

  /** Index into ALL_COMBOS, or -1 when the range is empty. */
  sample(rng: Rng): number {
    if (this.total <= 0) return -1;
    const target = rng() * this.total;
    let lo = 0;
    let hi = this.cumulative.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (this.cumulative[mid] > target) hi = mid;
      else lo = mid + 1;
    }
    return this.ids[lo];
  }
}

/** Simulated equity of a hand against one or more weighted ranges. */
export function equityVsRanges(
  hero: readonly Card[],
  board: readonly Card[],
  ranges: readonly Weights[],
  samples: number,
  rng: Rng,
): number {
  const samplers = ranges.map((r) => new RangeSampler(r));
  const used = new Uint8Array(52);
  const mine = [...hero, ...board, 0, 0, 0, 0, 0].slice(0, 7);
  const theirs = mine.slice();
  const start = 2 + board.length;
  let won = 0;
  let runs = 0;
  for (let n = 0; n < samples; n++) {
    used.fill(0);
    for (const c of hero) used[c] = 1;
    for (const c of board) used[c] = 1;
    const combos: number[] = [];
    let ok = true;
    for (const s of samplers) {
      let id = -1;
      for (let tries = 0; tries < 12; tries++) {
        const k = s.sample(rng);
        if (k < 0) break;
        const [a, b] = ALL_COMBOS[k];
        if (!used[a] && !used[b]) {
          id = k;
          used[a] = used[b] = 1;
          break;
        }
      }
      if (id < 0) {
        ok = false;
        break;
      }
      combos.push(id);
    }
    if (!ok) continue;
    for (let i = start; i < 7; i++) {
      let c = randomInt(rng, 52);
      while (used[c]) c = randomInt(rng, 52);
      used[c] = 1;
      mine[i] = theirs[i] = c;
    }
    const me = evaluate(mine);
    let share = 1;
    for (const id of combos) {
      theirs[0] = ALL_COMBOS[id][0];
      theirs[1] = ALL_COMBOS[id][1];
      const s = evaluate(theirs);
      if (s > me) {
        share = 0;
        break;
      }
      if (s === me) share++;
    }
    if (share) won += 1 / share;
    runs++;
  }
  return runs ? won / runs : 0.5;
}

/** Cards that turn a behind hand into the winner on the next card. */
export function winningOuts(hero: readonly Card[], villain: readonly Card[], board: readonly Card[]): Card[] {
  if (evaluate([...hero, ...board]) > evaluate([...villain, ...board])) return [];
  return deckWithout([...hero, ...villain, ...board]).filter(
    (c) => evaluate([...hero, ...board, c]) > evaluate([...villain, ...board, c]),
  );
}

/** Chance of hitting at least one of `outs` over the remaining cards. */
export function hitChance(outs: number, unseen: number, cardsToCome: number): number {
  let miss = 1;
  for (let i = 0; i < cardsToCome; i++) miss *= (unseen - outs - i) / (unseen - i);
  return 1 - miss;
}

/** The equity a call needs to break even: call / (pot after calling). */
export const requiredEquity = (potBeforeCall: number, call: number) => call / (potBeforeCall + call);
