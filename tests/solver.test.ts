import { expect, it } from "vitest";
import { parseCards } from "@/engine/cards";
import { comboIndex, type Weights } from "@/engine/ranges";
import { solve } from "@/solver/solve";

/**
 * A small game with a known answer. The last player holds the best hand or
 * nothing, half and half. The other always holds a hand in between. For a bet
 * of b into a pot of P, balanced play bluffs so that b / (P + 2b) of the bets
 * are bluffs, and calls often enough that bluffing breaks even: P / (P + b).
 */
it.each([[0.5], [1], [2]])("finds the known answer for a bet of %f pots", (f) => {
  const board = parseCards("AhKd8s5c2d");
  const range = (...hands: [string, number][]): Weights => {
    const w = new Float32Array(1326);
    for (const [h, x] of hands) {
      const [a, b] = parseCards(h);
      w[comboIndex(a, b)] = x;
    }
    return w;
  };
  // Hands that share no cards, so nothing is blocked.
  const catchers = range(["QhQc", 1]);
  const bettor = range(["AsAc", 1], ["7h6h", 1]);
  const s = solve({ board, pot: 100, stack: 100 * f, ranges: [catchers, bettor], menu: { bets: [[], [], [f]], raises: [], most: 1, lead: false } }, 2000);
  expect(s.gain).toBeLessThan(0.002);
  const plays = s.choices([0]);
  const often = (h: string) => plays.get(comboIndex(...(parseCards(h) as [number, number])))![1].share;
  expect(often("AsAc")).toBeCloseTo(1, 2);
  const bluffs = often("7h6h");
  expect(bluffs / (1 + bluffs)).toBeCloseTo(f / (1 + 2 * f), 2);
  expect(s.shares([0, 1])[1].share).toBeCloseTo(1 / (1 + f), 2);
});
