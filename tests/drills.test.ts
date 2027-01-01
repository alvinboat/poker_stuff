import { describe, expect, it } from "vitest";
import { DRILLS } from "@/content/titles";
import { makeQuestion } from "@/drills/generate";
import { dailyMix, openDrills } from "@/drills/mix";
import { recordAnswer, recordGameMistake } from "@/drills/schedule";
import { evaluate } from "@/engine/evaluate";
import { seededRng } from "@/engine/rng";
import { emptyProgress, parseProgress } from "@/storage/progress";

const DAY = 86_400_000;

describe("drill questions", () => {
  for (const d of DRILLS) {
    it(`${d.id}: well-formed, varied and answerable`, () => {
      const rng = seededRng(11);
      const answers = new Set<string>();
      const seen = new Set<string>();
      for (let i = 0; i < 400; i++) {
        const q = makeQuestion(d.id, rng);
        expect(q.choices.length, q.text).toBeGreaterThanOrEqual(2);
        expect(new Set(q.choices).size, JSON.stringify(q)).toBe(q.choices.length);
        expect(q.choices[q.answer], JSON.stringify(q)).toBeDefined();
        const cards = [...(q.hole ?? []), ...(q.board ?? []), ...(q.hands ?? []).flatMap((h) => h.cards)];
        expect(new Set(cards).size).toBe(cards.length);
        expect(q.text + q.explain).not.toMatch(/undefined|NaN|the under|null/);
        answers.add(q.choices[q.answer]);
        seen.add(JSON.stringify(q));
      }
      expect(answers.size).toBeGreaterThan(1);
      expect(seen.size).toBeGreaterThan(100);
    });
  }

  it("don’t give a number away by its place among the choices", () => {
    for (const id of ["count-your-outs", "track-the-pot", "bet-sizing", "pot-odds"] as const) {
      const rng = seededRng(4);
      const places = [0, 0, 0, 0];
      let n = 0;
      for (let i = 0; i < 600; i++) {
        const q = makeQuestion(id, rng);
        if (q.choices.length < 4) continue;
        places[q.answer]++;
        n++;
      }
      expect(Math.max(...places) / n, id).toBeLessThan(0.5);
    }
  });

  it("who-wins agrees with the evaluator", () => {
    const rng = seededRng(2);
    for (let i = 0; i < 200; i++) {
      const q = makeQuestion("who-wins", rng);
      const s = q.hands!.map((h) => evaluate([...h.cards, ...q.board!]));
      const best = Math.max(...s);
      const right = s.filter((x) => x === best).length > 1 ? q.choices.length - 1 : s.indexOf(best);
      expect(q.answer).toBe(right);
    }
  });
});

describe("practice schedule", () => {
  it("brings a missed skill back after a day, then at longer gaps", () => {
    let s = recordAnswer(undefined, false, 0);
    expect(s.due).toBe(DAY);
    const gaps: number[] = [];
    let now = 0;
    for (let i = 0; i < 40 && gaps.length < 4; i++) {
      now = Math.max(now, s.due);
      const before = s.due;
      s = recordAnswer(s, true, now);
      if (s.due !== before) gaps.push((s.due - now) / DAY);
    }
    expect(gaps).toEqual([1, 3, 7, 14]);
  });
  it("makes game mistakes due now", () => {
    const later = { seen: 5, right: 5, stage: 3, due: 100 * DAY, misses: 0 };
    expect(recordGameMistake(later, 5).due).toBe(5);
  });
  it("draws the daily mix only from open drills", () => {
    const p = emptyProgress();
    expect(dailyMix(p, 0, seededRng(1))).toEqual([]);
    p.lessons["pot-odds"] = { done: true, check: 1 };
    p.lessons["hand-rankings"] = { done: true, check: 1 };
    expect(openDrills(p)).toEqual(["who-wins", "pot-odds"]);
    const mix = dailyMix(p, 0, seededRng(1));
    expect(mix).toHaveLength(12);
    expect(new Set(mix.map((q) => q.drill))).toEqual(new Set(["who-wins", "pot-odds"]));
  });
});

describe("saved progress", () => {
  it("survives export and import, and rejects other files", () => {
    const p = emptyProgress();
    p.lessons.position = { done: true, check: 0.9 };
    p.rated.push({ level: 3, loss: 0.4, at: 1 });
    expect(parseProgress(JSON.stringify(p))).toEqual(p);
    for (const bad of ["", "[]", "{}", '{"version":1}', '{"version":1,"lessons":{"a":1},"skills":{},"rated":[],"games":[]}']) {
      expect(() => parseProgress(bad)).toThrow(/isn’t Fifth Street/);
    }
  });
});
