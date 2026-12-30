import { describe, expect, it } from "vitest";
import { parseCards, type Card } from "@/engine/cards";
import { seededRng, randomInt } from "@/engine/rng";
import {
  act, dealHand, legalActions, positionOf, replay, sidePots, startHand, type Action, type HandSetup,
} from "@/engine/table";

function setup(stacks: number[], holes: string[], runout: string, extra: Partial<HandSetup> = {}): HandSetup {
  return {
    stacks, button: 0, smallBlind: 1, bigBlind: 2, rake: null,
    holes: holes.map((h) => parseCards(h) as [Card, Card]), runout: parseCards(runout), ...extra,
  };
}
const to = (n: number): Action => ({ type: "raise", to: n });
const fold: Action = { type: "fold" };
const check: Action = { type: "check" };
const call: Action = { type: "call" };
const play = (s: HandSetup, ...actions: Action[]) => replay({ setup: s, actions });

const THREE = ["AhAd", "KhKd", "QhQd"];
const DRY = "2c7s9cJs3d";

describe("a hand of hold’em", () => {
  it("plays from deal to showdown", () => {
    const s = play(setup([200, 200, 200], THREE, DRY),
      to(6), call, call, // button raises, both blinds call
      check, check, to(10), call, fold,
      check, check, check, to(20), fold);
    expect(s.done).toBe(true);
    // Small blind called pre and flop then folded... the button wins without a showdown.
    expect(s.showdown).toBe(false);
    expect(s.net).toEqual([22, -16, -6]);
  });

  it("gives the big blind an option after limps", () => {
    const s = play(setup([200, 200, 200], THREE, DRY), call, call);
    expect(s.toAct).toBe(2);
    expect(legalActions(s)).toMatchObject({ canCheck: true, canRaise: true, minTo: 4 });
  });

  it("lets the big blind win uncontested blinds without rake", () => {
    const s = play(setup([200, 200, 200], THREE, DRY, { rake: { percent: 0.1, cap: 5 } }), fold, fold);
    expect(s.net).toEqual([0, -1, 1]);
    expect(s.rakeTaken).toBe(0);
  });

  it("makes the button the small blind heads-up, acting last after the flop", () => {
    const s = startHand(setup([200, 200], ["AhAd", "KhKd"], DRY));
    expect(s.toAct).toBe(0);
    act(s, call);
    act(s, check);
    expect(s.street).toBe(1);
    expect(s.toAct).toBe(1);
  });
});

describe("minimum raises", () => {
  it("requires at least the last raise size", () => {
    const s = play(setup([200, 200, 200], THREE, DRY), to(8)); // a raise of 6
    expect(legalActions(s).minTo).toBe(14);
    expect(() => act(s, to(13))).toThrow();
    act(s, to(14));
    expect(legalActions(s).minTo).toBe(20);
  });

  it("does not reopen the betting after a short all-in", () => {
    // Button raises to 10 (raise of 8); small blind goes all-in for 15 (only 5 more).
    const s = play(setup([200, 15, 200], THREE, DRY), to(10), to(15));
    expect(legalActions(s)).toMatchObject({ canRaise: true, minTo: 23 }); // big blind hasn't acted
    act(s, call);
    expect(s.toAct).toBe(0);
    expect(legalActions(s)).toMatchObject({ canRaise: false, callAmount: 5 });
    expect(() => act(s, to(40))).toThrow();
  });

  it("reopens once short all-ins add up to a full raise", () => {
    const s = play(setup([200, 15, 19, 200], [...THREE, "8h8d"], DRY), to(10), fold, to(15), to(19));
    // Seat 3 opened to 10 (a raise of 8) and now faces 19, which is 9 more.
    expect(s.toAct).toBe(3);
    expect(legalActions(s).canRaise).toBe(false); // everyone else is all-in or folded
    const t = play(setup([200, 15, 19, 200], [...THREE, "8h8d"], DRY), to(10), call, to(15), to(19));
    expect(t.toAct).toBe(3);
    expect(legalActions(t).canRaise).toBe(true);
  });
});

describe("pots", () => {
  it("builds side pots and pays each to its best hand", () => {
    // Short stack has the best hand, middle stack the second best.
    const s = play(setup([20, 50, 200], THREE, DRY), to(20), to(50), call);
    expect(s.net).toEqual([40, 10, -50]);
    expect(s.showdown).toBe(true);
  });

  it("returns the uncalled part of an all-in", () => {
    const s = play(setup([200, 30, 200], ["2h7d", "KhKd", "3h4d"], "Ac8s9cJsQd"), to(200), call, fold);
    expect(s.events).toContainEqual({ type: "refund", seat: 0, amount: 170 });
    expect(s.net).toEqual([-30, 32, -2]);
  });

  it("splits ties and gives the odd dollar to the left of the button", () => {
    const s = play(setup([200, 200, 200], ["AhKd", "AcKs", "2h3h"], "AdKcQs7h7d".replace("7h7d", "8h5d")),
      to(7), call, call, check, check, to(10), call, fold, check, check, check, check);
    // Pot is 21 + 20 = 41: small blind (left of the button) gets 21.
    expect(s.net).toEqual([3, 4, -7]);
  });

  it("keeps folded chips in the pot", () => {
    expect(sidePots([
      { committed: 10, folded: false }, { committed: 30, folded: true }, { committed: 20, folded: false },
    ])).toEqual([{ amount: 30, eligible: [0, 2] }, { amount: 30, eligible: [2] }]);
  });

  it("caps the rake", () => {
    const rake = { percent: 0.1, cap: 5 };
    const small = play(setup([200, 200, 200], THREE, DRY, { rake }), to(6), call, fold, check, to(5), fold);
    expect(small.rakeTaken).toBe(1);
    const big = play(setup([200, 200, 200], THREE, DRY, { rake }), to(200), call, fold);
    expect(big.rakeTaken).toBe(5);
    expect(big.net).toEqual([197, -200, -2]);
  });
});

describe("invariants", () => {
  it("never creates or loses chips across thousands of random hands", () => {
    const rng = seededRng(7);
    for (let i = 0; i < 20_000; i++) {
      const n = 2 + randomInt(rng, 8);
      const stacks = Array.from({ length: n }, () => 1 + randomInt(rng, rng() < 0.3 ? 12 : 300));
      const s = startHand(dealHand(rng, {
        stacks, button: randomInt(rng, n), smallBlind: 1, bigBlind: 2, rake: rng() < 0.5 ? { percent: 0.1, cap: 5 } : null,
      }));
      let guard = 0;
      while (!s.done) {
        if (++guard > 500) throw new Error("hand never ends");
        const l = legalActions(s);
        const r = rng();
        if (l.canRaise && r < 0.3) act(s, to(rng() < 0.3 ? l.maxTo : l.minTo + randomInt(rng, Math.min(20, l.maxTo - l.minTo + 1))));
        else if (l.canCheck) act(s, check);
        else act(s, r < 0.7 ? call : fold);
      }
      const total = s.players.reduce((a, p) => a + p.stack, 0) + s.rakeTaken;
      expect(total).toBe(stacks.reduce((a, b) => a + b, 0));
      expect(s.players.every((p) => p.stack >= 0)).toBe(true);
    }
  });
});

describe("positions", () => {
  it("names seats", () => {
    expect([0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => positionOf(i, 0, 9))).toEqual(
      ["BTN", "SB", "BB", "UTG", "UTG+1", "UTG+2", "LJ", "HJ", "CO"]);
    expect([0, 1, 2, 3, 4, 5].map((i) => positionOf(i, 0, 6))).toEqual(["BTN", "SB", "BB", "LJ", "HJ", "CO"]);
    expect(positionOf(1, 0, 2)).toBe("BB");
  });
});
