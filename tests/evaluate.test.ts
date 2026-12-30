import { describe, expect, it } from "vitest";
import { parseCards } from "@/engine/cards";
import { categoryOf, describeHand, evaluate } from "@/engine/evaluate";
import { equityOf, hitChance, requiredEquity, winningOuts } from "@/engine/equity";
import { parseRange, rangeShare, ALL_CLASSES, combosInClass } from "@/engine/ranges";

const ev = (t: string) => evaluate(parseCards(t));

describe("hand comparison", () => {
  it("names hands", () => {
    const cases: [string, string][] = [
      ["AhKhQhJhTh2c3d", "a royal flush"],
      ["5h4h3h2hAhKcKd", "a straight flush, five high"],
      ["9c9d9h9sKd2c3c", "four nines"],
      ["9c9d9hKsKd2c2d", "a full house, nines full of kings"],
      ["9c9d9hKsKdKc2d", "a full house, kings full of nines"],
      ["AhJh8h4h2hKcQd", "a flush, ace high"],
      ["Ah2c3d4s5h9c9d", "a straight, five high"],
      ["6h2c3d4s5hAc9d", "a straight, six high"],
      ["6h6c6d4sThAc9d", "three sixes"],
      ["KhKc6d6s4h4cAd", "two pair, kings and sixes"],
      ["KhKc6d7s4h2cAd", "a pair of kings"],
      ["KhQc6d7s4h2cAd", "ace high"],
    ];
    for (const [cards, name] of cases) expect(describeHand(parseCards(cards)), cards).toBe(name);
  });

  it("uses kickers and ignores a sixth card", () => {
    expect(ev("AhKc AdQs9h5c2d")).toBeGreaterThan(ev("AsQc AdKs9h5c2d".replace("Ks", "Js")));
    expect(ev("AhKc Ad9s8h7c2d")).toBe(ev("AsKd Ad9s8h7c2d".replace("Ad", "Ac")));
    // Board plays: both hands use the board's five cards.
    expect(ev("2h3c AdKsQhJcTd")).toBe(ev("4h5c AdKsQhJcTd"));
    // Two pair on board with a counterfeited small pair: kicker decides.
    expect(ev("2h2c KdKsQhQc7d")).toBeLessThan(ev("Ah3c KdKsQhQc7d"));
  });

  it("matches the known frequency of every five-card category", () => {
    const counts = new Array(9).fill(0);
    for (let a = 0; a < 48; a++)
      for (let b = a + 1; b < 49; b++)
        for (let c = b + 1; c < 50; c++)
          for (let d = c + 1; d < 51; d++)
            for (let e = d + 1; e < 52; e++) counts[categoryOf(evaluate([a, b, c, d, e]))]++;
    expect(counts).toEqual([1302540, 1098240, 123552, 54912, 10200, 5108, 3744, 624, 40]);
  });
});

describe("odds", () => {
  it("matches well-known matchups", () => {
    const eq = (a: string, b: string, board = "") => equityOf([parseCards(a), parseCards(b)], parseCards(board))[0];
    expect(eq("AsAh", "KdKc")).toBeCloseTo(0.82, 1);
    expect(eq("AsKs", "QdQh")).toBeCloseTo(0.46, 1);
    // Flush draw against an overpair, two cards to come.
    expect(eq("Ah5h", "KsKd", "Kh7h2c".replace("Kh", "Qh"))).toBeCloseTo(0.46, 1);
    // Royal flush on the board: always split.
    expect(eq("2c3c", "4d5d", "AhKhQhJhTh")).toBe(0.5);
  });

  it("counts outs and prices", () => {
    expect(winningOuts(parseCards("8h7h"), parseCards("AsAd"), parseCards("6h5hKcAc".slice(0, 6))).length).toBe(15);
    expect(hitChance(9, 47, 2)).toBeCloseTo(0.3497, 3);
    expect(hitChance(9, 46, 1)).toBeCloseTo(0.1957, 3);
    expect(requiredEquity(150, 50)).toBe(0.25);
  });
});

describe("ranges", () => {
  it("parses notation", () => {
    expect([...parseRange("JJ+")].sort()).toEqual(["AA", "JJ", "KK", "QQ"]);
    expect([...parseRange("ATs+")].sort()).toEqual(["AJs", "AKs", "AQs", "ATs"]);
    expect([...parseRange("A5s-A3s, T9o")].sort()).toEqual(["A3s", "A4s", "A5s", "T9o"]);
    expect(parseRange("AK").size).toBe(2);
    expect(() => parseRange("AKx")).toThrow();
    expect(ALL_CLASSES.reduce((n, h) => n + combosInClass(h), 0)).toBe(1326);
    expect(rangeShare(ALL_CLASSES)).toBe(1);
  });
});
