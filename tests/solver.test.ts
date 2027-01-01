import { expect, it } from "vitest";
import { parseCards } from "@/engine/cards";
import { comboIndex, type Weights } from "@/engine/ranges";
import { act, potOf, startHand } from "@/engine/table";
import { parseLine, stageHand } from "@/content/worked";
import { levelById } from "@/opponents/levels";
import { solve } from "@/solver/solve";
import { balancedPlay } from "@/solver/spot";
import { TableRead } from "@/strategy/read";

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

it("values an option it never takes as if the hand is played well afterwards", () => {
  // A set facing a big turn bet, with $12 left after calling. Calling and going all in are nearly
  // the same, because the last $12 follows on the river anyway.
  const setup = stageHand({ you: "BTN", hole: "7s7d", board: "Kh7c2dTs" });
  const s = startHand(setup);
  const read = new TableRead(setup.stacks.map(() => levelById(6).typical));
  for (const a of parseLine("f f f f f f r8 f c k r12 c r168")) {
    read.observe(s, a);
    act(s, a);
  }
  const ev = Object.fromEntries(balancedPlay(s, read)!.choices.map((c) => [c.action.type, c.ev]));
  expect(ev.fold).toBe(0);
  expect(ev.call).toBeGreaterThan(0);
  expect(Math.abs(ev.raise - ev.call)).toBeLessThan(0.15 * potOf(s));
});
