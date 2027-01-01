import { describe, expect, it } from "vitest";
import { makeQuestion } from "@/drills/generate";
import { dailyMix } from "@/drills/mix";
import { recordAnswer, recordQuestion } from "@/drills/schedule";
import { seededRng } from "@/engine/rng";
import { act, dealHand, replay, startHand } from "@/engine/table";
import { framesBetween, viewOf } from "@/game/protocol";
import { HERO, Session } from "@/game/session";
import { gradeDecision, gradeHand } from "@/grading/grade";
import { levelById, LEVELS } from "@/opponents/levels";
import { createTable, isDecent } from "@/opponents/profile";
import { decide } from "@/opponents/decide";
import { TableRead } from "@/strategy/read";
import { emptyProgress, parseProgress } from "@/storage/progress";

const names = ["You", "A", "B", "C", "D", "E", "F", "G", "H"];

/** Plays hands with the learner's seat on autopilot. */
function playHands(level: 1 | 3 | 5, seed: number, count: number, onStep?: (before: ReturnType<typeof structuredClone<Session["hand"]>>, g: Session) => void) {
  const g = new Session(level, seed);
  const hands = [];
  for (let n = 0; n < count; n++) {
    g.deal();
    while (!g.hand.done) {
      const before = structuredClone(g.hand);
      if (g.waitingForHero) g.apply(decide(g.hand, levelById(3).typical, g.read, g.rng, 60));
      else g.stepOpponent();
      onStep?.(before, g);
    }
    hands.push({ record: structuredClone(g.record), net: g.hand.net[HERO] });
  }
  return { g, hands };
}

describe("a session", () => {
  it("shows the closing action of every street, then each new card, without giving anything away", () => {
    playHands(1, 4, 40, (before, g) => {
      const frames = framesBetween(before, g.hand, names, HERO);
      const moved = g.hand.done || g.hand.street > before.street;
      expect(frames.length > 0).toBe(moved);
      if (!moved) return;
      const chips = (v: { seats: { stack: number }[]; pot: number }) => v.pot + v.seats.reduce((a, s) => a + s.stack, 0);
      const total = g.hand.setup.stacks.reduce((a, b) => a + b, 0);
      expect(frames[0].board).toEqual(viewOf(before, names, HERO).board);
      expect(chips(frames[0])).toBe(total);
      for (const f of frames) {
        expect(f.done).toBe(false);
        expect(f.legal).toBeNull();
        f.seats.forEach((s, i) => i !== HERO && expect(s.cards).toBeNull());
      }
    });
  });

  it("deals the rest of the board a street at a time when everyone is all in before the flop", () => {
    const s = startHand(dealHand(seededRng(3), { stacks: names.map(() => 200), button: 0, smallBlind: 1, bigBlind: 2, rake: null }));
    act(s, { type: "raise", to: 200 });
    while (s.players.some((p, i) => i !== s.toAct && !p.folded && !p.allIn)) act(s, { type: "fold" });
    const before = structuredClone(s);
    act(s, { type: "call" });
    const frames = framesBetween(before, s, names, HERO);
    expect(frames.map((f) => f.board.length)).toEqual([0, 3, 4, 5]);
    expect(frames.every((f) => !f.done && f.seats.every((x, i) => i === HERO || !x.cards))).toBe(true);
  });

  it("keeps the learner’s money straight and explains top-ups", () => {
    const { g } = playHands(1, 9, 60);
    // Win or lose, everything on the table was either bought or won.
    expect(g.boughtIn % 1).toBe(0);
    expect(g.boughtIn).toBeGreaterThanOrEqual(200);
    const h = new Session(1, 2);
    h.deal();
    h.hand.done = true;
    h.hand.net = h.hand.players.map(() => 0);
    h.hand.players[HERO].stack = 40;
    h.hand.players[3].stack = 900;
    const leaver = h.seats[3].opponent!.name;
    h.deal();
    expect(h.boughtIn).toBe(360);
    expect(h.notice).toContain("You add $160");
    expect(h.notice).toContain(`${leaver} leaves with $900`);
    expect(h.seats[3].opponent!.name).not.toBe(leaver);
  });

  it("grades every saved hand with legal suggestions and no contradictions", () => {
    for (const level of [1, 3, 5] as const) {
      for (const { record } of playHands(level, 20 + level, 60).hands) {
        for (const d of gradeHand(record, HERO, levelById(level).typical, 400)) {
          const s = replay(record, d.step);
          expect(() => act(s, d.best), d.why).not.toThrow();
          expect(d.loss).toBeGreaterThanOrEqual(0);
          if (d.numbers && d.toCall) {
            const { equity, required } = d.numbers;
            if (d.why.includes("so calling makes money")) expect(equity, d.why).toBeGreaterThanOrEqual(required);
            if (d.why.includes("so folding saves money")) expect(equity, d.why).toBeLessThan(required);
          }
          if (d.street === 3) expect(d.why).not.toMatch(/draws pay|next card|improve/);
          expect(d.why).not.toMatch(/undefined|NaN|about 0%/);
          if (d.action.type === "raise") expect(d.why).not.toMatch(new RegExp(`\\$${d.action.to} might earn`));
        }
      }
    }
  });
});

describe("the amount already filled in", () => {
  it("is never a mistake when raising is right", () => {
    let raises = 0;
    for (const { record } of playHands(1, 77, 150).hands) {
      for (const d of gradeHand(record, HERO, levelById(1).typical, 50)) {
        if (d.street > 0 || d.best.type !== "raise") continue;
        const s = replay(record, d.step);
        const { legal, usual } = viewOf(s, names, HERO);
        const to = Math.max(legal!.minTo, Math.min(legal!.maxTo, usual!));
        const read = new TableRead(names.map(() => levelById(1).typical));
        expect(gradeDecision(s, { type: "raise", to }, read, d.step).verdict).toBe("good");
        raises++;
      }
    }
    expect(raises).toBeGreaterThan(8);
  });
});

describe("tables", () => {
  it("seat one or two decent players at level 3", () => {
    for (let seed = 0; seed < 200; seed++) {
      const decent = createTable(seededRng(seed), levelById(3), 8).filter(isDecent).length;
      expect(decent).toBeGreaterThanOrEqual(1);
      expect(decent).toBeLessThanOrEqual(2);
    }
  });
  it("fade the help as levels rise", () => {
    expect(LEVELS.map((l) => [l.help.pot, l.help.bets, l.help.hand, l.hints])).toEqual([
      [true, true, true, true], [true, true, false, true], [false, true, false, true], [false, false, false, false], [false, false, false, false], [false, false, false, false],
    ]);
  });
});

describe("progress", () => {
  it("drops damaged hands on import and keeps the rest", () => {
    const { hands } = playHands(3, 5, 2);
    const good = hands.map((h) => ({ ...h, names, hinted: false }));
    const p = emptyProgress();
    p.games.push({ id: "g", at: 1, level: 3, net: 0, hands: good });
    const text = JSON.stringify({ ...p, games: [{ ...p.games[0], hands: [...good, { ...good[0], record: { setup: {}, actions: [] } }, { ...good[0], record: { ...good[0].record, actions: [{ type: "dance" }] } }] }] });
    expect(parseProgress(text)).toEqual(p);
  });
  it("reads files saved before missed questions were tracked", () => {
    const { missed, ...old } = emptyProgress();
    expect(missed).toEqual([]);
    expect(parseProgress(JSON.stringify(old)).missed).toEqual([]);
  });
  it("survives an out-of-range schedule", () => {
    const s = recordAnswer({ seen: 1, right: 1, stage: 99, due: 0, misses: 0 }, true, 1000);
    expect(Number.isFinite(s.due)).toBe(true);
  });
  it("brings missed quick-check questions back until they’re right", () => {
    const q = { ...makeQuestion("pot-odds", seededRng(1)), drill: undefined, id: "pot-odds:x" };
    let p = recordQuestion(emptyProgress(), q, false, 0);
    expect(dailyMix(p, 0, seededRng(1), [q]).map((x) => x.id)).toEqual(["pot-odds:x"]);
    p = recordQuestion(p, q, true, 0);
    expect(p.missed).toEqual([]);
  });
});
