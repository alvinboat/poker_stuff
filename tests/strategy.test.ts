import { describe, expect, it } from "vitest";
import { parseCards, type Card } from "@/engine/cards";
import { ALL_CLASSES, comboIndex, handClass, rangeShare } from "@/engine/ranges";
import { seededRng } from "@/engine/rng";
import { act, potOf, startHand, type Action, type HandSetup, type HandState } from "@/engine/table";
import { gradeDecision, gradeHand } from "@/grading/grade";
import { ratingForLoss, ratingOf } from "@/grading/rating";
import { decide } from "@/opponents/decide";
import { levelById, type LevelId } from "@/opponents/levels";
import { Notice } from "@/opponents/notice";
import { drawOuts, textureOf, groupOf } from "@/strategy/board";
import { analyse } from "@/strategy/ev";
import { OPEN, OPENING_SEATS, VS_LIMP, VS_RAISE, VS_THREE_BET, VS_FOUR_BET, VS_MANY_RAISES, VS_COLD_THREE_BET, type Response } from "@/strategy/charts";
import { HAND_PERCENTILE } from "@/strategy/hands";
import { preflopPolicy, preflopSpot } from "@/strategy/preflop";
import { TableRead } from "@/strategy/read";

const fold: Action = { type: "fold" }, check: Action = { type: "check" }, call: Action = { type: "call" };
const to = (n: number): Action => ({ type: "raise", to: n });

/** Two-player pot after the flop: seat 0 (button) opened, seat 2 (big blind) called. */
function headsUp(hero: string, board: string, level: LevelId, actions: Action[], stack = 200) {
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
  return { s, read };
}
function heads(...spot: Parameters<typeof headsUp>) {
  const { s, read } = headsUp(...spot);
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
    const all: Response[] = [...Object.values(VS_LIMP), ...Object.values(VS_THREE_BET), ...Object.values(VS_FOUR_BET), VS_MANY_RAISES, VS_COLD_THREE_BET,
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

  it("three of a kind on the board isn't the learner's own strong hand", () => {
    const group = (hole: string, board: string) => groupOf(parseCards(hole), parseCards(board));
    expect(group("7c 2d", "Qs Qh Qd")).toBe("nothing");
    expect(group("7c 2d", "Qs Qh Qd 5c")).toBe("nothing");
    expect(group("Qc 2d", "Qs Qh 7d")).toBe("very strong");
    expect(group("Qc 2d", "Qs Qh Qd")).toBe("very strong");
    expect(group("5s 5d", "Qs Qh Qd")).toBe("very strong");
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

  it("keeps a side pot away from a player who is already all in", () => {
    // The button is all in for $20. The two blinds have put in $60 each, so $80 is a side pot.
    const holes = ["KcKd", "AhAc", "8h7h"].map((h) => parseCards(h) as [Card, Card]);
    const s = startHand({ stacks: [20, 200, 200], button: 0, smallBlind: 1, bigBlind: 2, rake: null, holes, runout: parseCards("Kh9s4d2c3s") });
    const read = new TableRead([0, 1, 2].map(() => levelById(3).typical));
    for (const a of [to(20), call, to(60), call, check, check, check, check]) { read.observe(s, a); act(s, a); }
    // Everyone's cards are known here: the kings win the main pot, the aces the side pot.
    holes.forEach(([a, b], i) => { read.ranges[i].fill(0); read.ranges[i][comboIndex(a, b)] = 1; });
    const { options, pot } = analyse(s, read, 400, seededRng(1), { raises: [40] });
    expect(pot).toBe(140);
    expect(options[0].action.type).toBe("check");
    expect(options[0].ev).toBeGreaterThan(75);
    expect(options[0].ev).toBeLessThan(95);
    expect(options[1].ev).toBeLessThan(125);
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
      for (const a of [to(8), fold, call, check, to(12)]) { read.observe(s, a); act(s, a); }
      const rng = seededRng(3);
      return new Set(Array.from({ length: 40 }, () => JSON.stringify(decide(s, typical, read, rng))));
    };
    const a = deal("AhAdQhQd");
    expect(a.size).toBeGreaterThan(1);
    // Changing everyone else's cards changes nothing.
    expect(deal("3h3d5h5d")).toEqual(a);
  });

  it("bet the same amounts with strong and weak hands when skilled, and check some good ones", () => {
    const t = { ...levelById(5).typical, skill: 1 };
    const play = (hero: string) => {
      const { s, read } = headsUp(hero, "Kc7h2d", 5, [check]);
      const rng = seededRng(6);
      const bets = Array.from({ length: 400 }, () => decide(s, t, read, rng)).flatMap((a) => (a.type === "raise" ? [a.to] : []));
      return { often: bets.length / 400, small: bets.filter((x) => x <= 7).length / bets.length };
    };
    const set = play("7c7d");
    const air = play("QsJs");
    expect(air.often).toBeGreaterThan(0.1);
    expect(Math.abs(set.small - air.small)).toBeLessThan(0.35);
    expect(set.often).toBeGreaterThan(0.6);
    // A check can still be a good hand, so checking never gives away weakness.
    const pair = play("KhTd");
    expect(pair.often).toBeGreaterThan(0.2);
    expect(pair.often).toBeLessThan(0.9);
  });

  it("don't pay off a bet of several times the pot with an ordinary pair, at any level", () => {
    for (const level of [1, 2, 3, 4, 5] as LevelId[]) {
      const t = levelById(level).typical;
      const calls = (bet: number) => {
        const { s, read } = headsUp("Th9h", "Kc9d5h2s", level, [check, check, to(bet)]);
        const rng = seededRng(8);
        return Array.from({ length: 150 }, () => decide(s, t, read, rng)).filter((a) => a.type !== "fold").length / 150;
      };
      const pot = potOf(headsUp("Th9h", "Kc9d5h2s", level, [check, check, check]).s);
      expect(calls(pot * 4)).toBeLessThan(0.45);
      expect(calls(Math.round(pot / 3))).toBeGreaterThan(calls(pot * 4) + 0.2);
    }
  });

  it("notice a learner who never folds, and nothing about one they haven't seen play", () => {
    const typical = levelById(5).typical;
    const notice = new Notice(typical);
    expect(notice.traits()).toEqual(typical);
    const { s, read } = headsUp("AhKd", "Qc8h4d", 5, [to(8)]);
    for (let i = 0; i < 40; i++) notice.observe(s, call, read);
    expect(notice.traits().stickiness).toBeGreaterThan(typical.stickiness + 0.2);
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
    for (const level of [1, 2, 3, 4, 5, 6] as const) {
      const r = [5, 3, 1.5, 0.8, 0.4, 0.2, 0.05, 0].map((l) => ratingForLoss(level, l));
      for (let i = 1; i < r.length; i++) expect(r[i]).toBeGreaterThanOrEqual(r[i - 1]);
    }
  });
  it("needs enough hands", () => {
    const rows = (n: number, level: LevelId, loss: number) => Array.from({ length: n }, () => ({ level, loss }));
    expect(ratingOf(rows(10, 3, 0.1))).toBeNull();
    expect(ratingOf(rows(30, 3, 0.1))).toBeGreaterThan(ratingOf(rows(30, 3, 2))!);
  });
  it("can’t be earned by folding everything", () => {
    const rows = (played: number) => Array.from({ length: 100 }, (_, i) => ({ level: 3 as LevelId, loss: 0.3, played: i < played }));
    expect(ratingOf(rows(1))).toBeNull();
    expect(ratingOf(rows(12))).not.toBeNull();
  });
});

describe("re-raises can’t be abused", () => {
  const combos = (h: string) => (h.length === 2 ? 6 : h[2] === "s" ? 4 : 12);
  const regular = levelById(4).typical;
  /** The seat raises to $8, a blind makes it `again`, and it's back on the raiser. */
  const facing = (opener: number, again: number) => {
    const holes = Array.from({ length: 9 }, (_, i) => [i * 2, i * 2 + 1] as [Card, Card]);
    const s = startHand({ stacks: Array<number>(9).fill(200), button: 0, smallBlind: 1, bigBlind: 2, rake: null, holes, runout: [40, 41, 42, 43, 44] as Card[] });
    while (s.toAct !== opener) act(s, fold);
    act(s, to(8));
    while (s.toAct !== 2) act(s, fold);
    act(s, to(again));
    return preflopSpot(s, opener);
  };
  const keeps = (opener: number, again: number, wild = 0) => {
    const spot = facing(opener, again);
    let all = 0, kept = 0;
    for (const h of OPEN[spot.position]) {
      all += combos(h);
      kept += combos(h) * (1 - preflopPolicy(h, spot, { ...regular, skill: 1 }, wild).fold);
    }
    return kept / all;
  };
  it("keeps enough hands that re-raising with anything doesn’t pay", () => {
    for (const opener of [3, 6, 7, 8, 0]) expect(keeps(opener, 32)).toBeGreaterThan(0.28);
  });
  it("doesn’t fold to a raise of next to nothing", () => {
    for (const opener of [3, 6, 0]) expect(keeps(opener, 14)).toBeGreaterThan(0.85);
  });
  it("keeps enough of its own re-raises when the first raiser raises again", () => {
    const player = { ...regular, skill: 1 };
    for (const [opener, again] of [[3, 7], [6, 0], [8, 0], [0, 1], [0, 2]]) {
      const holes = Array.from({ length: 9 }, (_, i) => [i * 2, i * 2 + 1] as [Card, Card]);
      const s = startHand({ stacks: Array<number>(9).fill(200), button: 0, smallBlind: 1, bigBlind: 2, rake: null, holes, runout: [40, 41, 42, 43, 44] as Card[] });
      const goTo = (seat: number) => { while (s.toAct !== seat) act(s, fold); };
      goTo(opener);
      act(s, to(8));
      goTo(again);
      const first = preflopSpot(s, again);
      act(s, to(28));
      goTo(opener);
      act(s, to(65));
      goTo(again);
      const now = preflopSpot(s, again);
      expect(now.raisedBack).toBe(true);
      let all = 0, kept = 0;
      for (const h of ALL_CLASSES) {
        const n = combos(h) * preflopPolicy(h, first, player).raise;
        all += n;
        kept += n * (1 - preflopPolicy(h, now, player).fold);
      }
      expect(kept / all, `seat ${again} against seat ${opener}`).toBeGreaterThan(0.42);
    }
  });
  it("fights back against someone known to raise far too often", () => {
    expect(keeps(0, 32, 0.3)).toBeGreaterThan(keeps(0, 32) + 0.2);
  });
});

it("grades a whole hand for one seat", () => {
  const holes = ["AhKd", "7c2d", "9c9d"].map((h) => parseCards(h) as [Card, Card]);
  const setup: HandSetup = { stacks: [200, 200, 200], button: 0, smallBlind: 1, bigBlind: 2, rake: null, holes, runout: parseCards("Ks7h4d2cJc") };
  const d = gradeHand({ setup, actions: [to(6), fold, call, check, to(8), fold] }, 0, levelById(3).typical);
  expect(d.map((x) => x.street)).toEqual([0, 1]);
  expect(d[0].verdict).toBe("good");
});
