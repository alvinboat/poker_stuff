import { describe, expect, it } from "vitest";
import { parseCards, type Card } from "@/engine/cards";
import { handClass, rangeShare } from "@/engine/ranges";
import { seededRng } from "@/engine/rng";
import { act, startHand, type Action, type HandSetup, type HandState } from "@/engine/table";
import { gradeDecision, gradeHand } from "@/grading/grade";
import { ratingForLoss, ratingOf, readiness } from "@/grading/rating";
import { decide } from "@/opponents/decide";
import { levelById, type LevelId } from "@/opponents/levels";
import { drawOuts, textureOf } from "@/strategy/board";
import { OPEN, OPENING_SEATS, VS_LIMP, VS_RAISE, VS_THREE_BET, VS_FOUR_BET, VS_COLD_THREE_BET, type Response } from "@/strategy/charts";
import { HAND_PERCENTILE } from "@/strategy/hands";
import { preflopPolicy, preflopSpot } from "@/strategy/preflop";
import { TableRead } from "@/strategy/read";

const fold: Action = { type: "fold" }, check: Action = { type: "check" }, call: Action = { type: "call" };
const to = (n: number): Action => ({ type: "raise", to: n });

/** Two-player pot after the flop: seat 0 (button) opened, seat 2 (big blind) called. */
function heads(hero: string, board: string, level: LevelId, actions: Action[], stack = 200) {
  const spare = "2h3h4h5h6h7h8h9h2s3s4s5s6s7s8s9s2d3d4d5d".match(/../g)!.map((c) => parseCards(c)[0]);
  const used = new Set([...parseCards(hero), ...parseCards(board)]);
  const free = spare.filter((c) => !used.has(c));
  const runout = [...parseCards(board)];
  while (runout.length < 5) runout.push(free.pop()!);
  const pair = () => [free.pop()!, free.pop()!] as [Card, Card];
  const setup: HandSetup = {
    stacks: [stack, stack, stack], button: 0, smallBlind: 1, bigBlind: 2, rake: null,
    holes: [parseCards(hero) as [Card, Card], pair(), pair()], runout,
  };
  const s = startHand(setup);
  const read = new TableRead(setup.stacks.map(() => levelById(level).typical));
  for (const a of [to(8), fold, call, ...actions]) {
    read.observe(s, a);
    act(s, a);
  }
  expect(s.toAct).toBe(0);
  return (a: Action) => gradeDecision(s, a, read, 0, 4000);
}
const bad = ["mistake", "big mistake"];

describe("charts", () => {
  it("get wider toward the button and match published widths", () => {
    const widths = OPENING_SEATS.map((p) => rangeShare(OPEN[p]));
    const published = [[0.1, 0.125], [0.11, 0.14], [0.14, 0.17], [0.16, 0.19], [0.19, 0.22], [0.25, 0.31], [0.4, 0.48], [0.3, 0.485]];
    widths.forEach((w, i) => {
      expect(w, OPENING_SEATS[i]).toBeGreaterThanOrEqual(published[i][0]);
      expect(w, OPENING_SEATS[i]).toBeLessThanOrEqual(published[i][1]);
    });
    for (let i = 1; i < 7; i++) for (const h of OPEN[OPENING_SEATS[i - 1]]) expect(OPEN[OPENING_SEATS[i]].has(h), h).toBe(true);
  });

  it("never list a hand as both a raise and a call", () => {
    const all: Response[] = [...Object.values(VS_LIMP), ...Object.values(VS_THREE_BET), VS_FOUR_BET, VS_COLD_THREE_BET,
      ...Object.values(VS_RAISE).flatMap((g) => Object.values(g))];
    for (const r of all) for (const h of r.raise) expect(r.call.has(h), h).toBe(false);
  });

  it("orders starting hands sensibly", () => {
    const p = HAND_PERCENTILE;
    expect(p.AA).toBe(0);
    expect(p.KK).toBeLessThan(p.QQ);
    expect(p.AKs).toBeLessThan(p.AKo);
    expect(p["72o"]).toBeGreaterThan(0.9);
  });
});

describe("board reading", () => {
  it("counts draws", () => {
    const outs = (h: string, b: string) => drawOuts(parseCards(h), parseCards(b));
    expect(outs("AhKh", "7h2h9c")).toBe(9);
    expect(outs("8c7d", "6h5sKc")).toBe(8);
    expect(outs("8c7d", "9h5sKc")).toBe(4);
    expect(outs("8h7h", "6h5hKc")).toBe(15);
    expect(outs("AcKd", "7h2s9c")).toBe(0);
    expect(outs("2c2d", "9hTsJcQd")).toBe(0); // the draw belongs to everyone
  });
  it("judges texture", () => {
    expect(textureOf(parseCards("Kh7c2d")).wetness).toBeLessThan(0.21);
    expect(textureOf(parseCards("9h8h7c")).wetness).toBeGreaterThan(0.6);
  });
});

describe("grading against textbook answers", () => {
  const nine = (hero: string, seat: number, actions: Action[]): HandState => {
    const used = new Set(parseCards(hero));
    const free = Array.from({ length: 52 }, (_, i) => i).filter((c) => !used.has(c));
    const holes = Array.from({ length: 9 }, () => [free.pop()!, free.pop()!] as [Card, Card]);
    holes[seat] = parseCards(hero) as [Card, Card];
    const s = startHand({ stacks: Array(9).fill(200), button: 0, smallBlind: 1, bigBlind: 2, rake: null, holes, runout: free.slice(0, 5) });
    for (const a of actions) act(s, a);
    expect(s.toAct).toBe(seat);
    return s;
  };
  const pre = (hero: string, seat: number, actions: Action[], a: Action) =>
    gradeDecision(nine(hero, seat, actions), a, new TableRead(Array(9).fill(levelById(3).typical)));

  it("grades starting hands", () => {
    expect(pre("AhAd", 3, [], to(6)).verdict).toBe("good");
    expect(pre("AhAd", 3, [], fold).verdict).toBe("big mistake");
    expect(bad).toContain(pre("AhAd", 3, [], call).verdict);
    expect(pre("7h2d", 3, [], fold).verdict).toBe("good");
    expect(bad).toContain(pre("7h2d", 3, [], to(6)).verdict);
    // King-nine offsuit: fold early, raise on the button.
    expect(pre("Kh9d", 3, [], fold).verdict).toBe("good");
    expect(pre("Kh9d", 0, Array(6).fill(fold), to(6)).verdict).toBe("good");
    // Ace-jack offsuit is dominated by an early raiser's range.
    expect(bad).toContain(pre("AhJd", 6, [to(8), fold, fold], call).verdict);
    expect(pre("6h6d", 6, [to(8), fold, fold], call).verdict).toBe("good");
    expect(bad).toContain(pre("AhAd", 2, [...Array(6).fill(fold), call, call].slice(0, 8), check).verdict);
    // Folding in the big blind when checking is free.
    expect(pre("7h2d", 2, [...Array(6).fill(fold), call, call].slice(0, 8), check).verdict).toBe("good");
  });

  it("follows the price with a flush draw", () => {
    // Nine outs on the turn hit about 20% of the time.
    const cheap = heads("Ah5h", "Kh9h2c7d", 3, [check, check, to(3)]);
    expect(cheap(call).verdict).not.toMatch(/mistake/);
    expect(bad).toContain(cheap(fold).verdict);
    const dear = heads("6h5h", "KhQh2cTd", 3, [check, check, to(60)]);
    expect(dear(fold).verdict).toBe("good");
    expect(bad).toContain(dear(call).verdict);
  });

  it("folds a hopeless hand and never folds the nuts", () => {
    const air = heads("7h6d", "AcKdQs9h2c", 3, [check, check, check, check, to(17)]);
    expect(air(fold).verdict).toBe("good");
    expect(bad).toContain(air(call).verdict);
    const nuts = heads("AhKh", "QhJhTh2c2d", 3, [check, check, check, check, to(17)]);
    expect(nuts(fold).verdict).toBe("big mistake");
    expect(bad).toContain(nuts(call).verdict);
  });

  it("bets strong hands for value, especially on wet boards", () => {
    const set = heads("9h9d", "9s8h7hKc", 2, [check, check, check]);
    expect(bad).toContain(set(check).verdict);
    expect(set(check).best.type).toBe("raise");
    const river = heads("AhKd", "Kc8h4d2s2c", 1, [check, to(10), call, check, check, check]);
    expect(bad).toContain(river(check).verdict);
  });

  it("doesn’t bluff calling stations", () => {
    const g = heads("7h6h", "KcQd8s4c2d", 1, [check, to(10), call, check, to(20), call, check]);
    expect(g(check).verdict).not.toMatch(/mistake/);
    expect(bad).toContain(g(to(50)).verdict);
  });

  it("gives the same verdict every time", () => {
    const g = heads("AhKd", "Kc8h4d", 3, [check]);
    expect(g(to(10))).toEqual(g(to(10)));
  });
});

describe("opponents", () => {
  it("vary their play and never act on hidden cards", () => {
    const base = heads("AhKd", "Kc8h4d", 3, [check]);
    expect(base(check)).toBeTruthy();
    const deal = (others: string): Set<string> => {
      const holes = [others.slice(0, 4), others.slice(4, 8), "9c9d"].map((h) => parseCards(h) as [Card, Card]);
      const s = startHand({ stacks: [200, 200, 200], button: 0, smallBlind: 1, bigBlind: 2, rake: null, holes, runout: parseCards("Ks7h4d2cJc") });
      const typical = levelById(3).typical;
      const read = new TableRead([typical, typical, typical]);
      for (const a of [to(8), fold, call]) { read.observe(s, a); act(s, a); }
      const rng = seededRng(3);
      return new Set(Array.from({ length: 40 }, () => JSON.stringify(decide(s, typical, read, rng))));
    };
    const a = deal("AhAdQhQd");
    expect(a.size).toBeGreaterThan(1);
    // Changing everyone else's cards changes nothing.
    expect(deal("3h3d5h5d")).toEqual(a);
  });

  it("open wider in late position when skilled", () => {
    const t = { ...levelById(5).typical, skill: 1 };
    const share = (folds: number) => {
      const holes = Array.from({ length: 9 }, (_, i) => [i * 2, i * 2 + 1] as [Card, Card]);
      const s = startHand({ stacks: Array(9).fill(200), button: 0, smallBlind: 1, bigBlind: 2, rake: null, holes, runout: [40, 41, 42, 43, 44] });
      for (let i = 0; i < folds; i++) act(s, fold);
      const spot = preflopSpot(s, s.toAct);
      let sum = 0;
      for (let a = 0; a < 52; a++) for (let b = 0; b < a; b++) sum += preflopPolicy(handClass(a, b), spot, t).raise;
      return sum / 1326;
    };
    expect(share(0)).toBeLessThan(0.15);
    expect(share(6)).toBeGreaterThan(0.35);
  });
});

describe("rating", () => {
  it("rises as less value is given up", () => {
    for (const level of [1, 2, 3, 4, 5] as const) {
      const r = [5, 3, 1.5, 0.8, 0.4, 0.2, 0.05, 0].map((l) => ratingForLoss(level, l));
      for (let i = 1; i < r.length; i++) expect(r[i]).toBeGreaterThanOrEqual(r[i - 1]);
    }
  });
  it("needs enough hands, and 500 at level 3 for the casino", () => {
    const rows = (n: number, level: LevelId, loss: number) => Array.from({ length: n }, () => ({ level, loss }));
    expect(ratingOf(rows(10, 3, 0.1))).toBeNull();
    expect(readiness(rows(500, 2, 0.1)).ready).toBe(false);
    expect(readiness(rows(499, 3, 0.1)).ready).toBe(false);
    expect(readiness(rows(500, 3, 0.1)).ready).toBe(true);
    expect(readiness(rows(500, 3, 2)).ready).toBe(false);
  });
});

it("grades a whole hand for one seat", () => {
  const holes = ["AhKd", "7c2d", "9c9d"].map((h) => parseCards(h) as [Card, Card]);
  const setup: HandSetup = { stacks: [200, 200, 200], button: 0, smallBlind: 1, bigBlind: 2, rake: null, holes, runout: parseCards("Ks7h4d2cJc") };
  const d = gradeHand({ setup, actions: [to(6), fold, call, check, to(8), fold] }, 0, levelById(3).typical);
  expect(d.map((x) => x.street)).toEqual([0, 1]);
  expect(d[0].verdict).toBe("good");
});
