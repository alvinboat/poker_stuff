import { describe, expect, it } from "vitest";
import { warmUp, WARM_UP_SIZE } from "@/drills/mix";
import { seededRng } from "@/engine/rng";
import { legalActions, replay } from "@/engine/table";
import { seenOf } from "@/game/seen";
import { HERO, Session } from "@/game/session";
import type { SavedHand } from "@/game/protocol";
import type { Spot } from "@/practice/finder";
import { typeQuiz } from "@/practice/quizzes";
import { RECIPES } from "@/practice/recipes";
import { PracticeRun } from "@/practice/run";
import { withRules } from "@/practice/taught";
import { gradeHand } from "@/grading/grade";
import { readLesson } from "@/content/lessons";
import { CHAPTERS, dayOf } from "@/content/titles";
import { emptyProgress, parseProgress } from "@/storage/progress";

function playHands(count: number): SavedHand[] {
  const g = new Session(1, 7);
  const out: SavedHand[] = [];
  for (let i = 0; i < count; i++) {
    g.deal();
    while (!g.hand.done) {
      if (g.waitingForHero) g.apply({ type: legalActions(g.hand).canCheck ? "check" : "fold" });
      else g.stepOpponent();
    }
    out.push({ record: g.record, names: g.seats.map((s) => s.opponent?.name ?? "You"), net: g.hand.net[HERO], hinted: false });
  }
  return out;
}

describe("practice tables", () => {
  it("has a recipe with a brief, tips and a reachable goal for every day", () => {
    for (const { slug } of CHAPTERS) {
      const r = RECIPES[slug];
      expect(r, slug).toBeDefined();
      expect(r.brief.length, slug).toBeGreaterThan(20);
      expect(r.tips.length, slug).toBeGreaterThanOrEqual(2);
      expect(r.goal, slug).toBeLessThanOrEqual(r.kind === "game" ? 100 : r.count);
    }
  });
  for (const [slug, r] of Object.entries(RECIPES)) {
    if (r.kind !== "quiz") continue;
    it(`${slug}: asks questions with one clear answer`, () => {
      const rng = seededRng(11);
      for (let i = 0; i < 6; i++) {
        const { question: q } = r.make(rng);
        expect(new Set(q.choices).size, q.text).toBe(q.choices.length);
        expect(q.answer, q.text).toBeGreaterThanOrEqual(0);
        expect(q.answer, q.text).toBeLessThan(q.choices.length);
        expect(JSON.stringify(q)).not.toMatch(/NaN|undefined/);
      }
    }, 20000);
  }
});

describe("practice hands follow the lesson", () => {
  for (const [slug, r] of Object.entries(RECIPES)) {
    if (r.kind !== "spots" || !r.finds.some((f) => f(seededRng(1)).rule)) continue;
    it(`${slug}: the lesson's rule and the best play agree`, () => {
      const run = new PracticeRun(slug, 3);
      for (let i = 0; i < 3; i++) {
        const spot = run.prepare() as Spot;
        if (!spot.lesson) continue;
        expect(spot.lesson.plays).toContain(spot.best.kind);
        expect(spot.lesson.because).toMatch(/[.:].*$/);
      }
    }, 30_000);
  }

  it("shows player types with records that match the lesson's numbers", () => {
    const rng = seededRng(12);
    for (let i = 0; i < 4; i++) {
      const q = typeQuiz(rng).question;
      const [played, raised] = q.facts!.slice(0, 2).map(([, v]) => Number.parseInt(v, 10) / 40);
      const type = q.choices[q.answer];
      if (type === "Calling station" || type === "Maniac") expect(played).toBeGreaterThanOrEqual(0.45);
      else expect(played).toBeLessThan(0.3);
      if (type === "Calling station") expect(raised).toBeLessThanOrEqual(0.1);
      if (type === "Maniac") expect(raised).toBeGreaterThanOrEqual(0.25);
    }
  }, 30_000);
});

describe("rules in game feedback", () => {
  it("adds the lesson's reason, and only softens a grade when the rule was followed", () => {
    const g = new Session(2, 41);
    let explained = 0;
    for (let i = 0; i < 25; i++) {
      g.deal();
      while (!g.hand.done) {
        if (!g.waitingForHero) g.stepOpponent();
        else g.apply(legalActions(g.hand).canCheck ? { type: "check" } : { type: "call" });
      }
      const graded = gradeHand(g.record, HERO, g.level.typical, 200);
      const told = withRules(g.record, graded);
      told.forEach(({ rule, ...d }, i) => {
        if (rule?.startsWith("You followed the rule")) {
          expect(graded[i].verdict).toMatch(/mistake/);
          expect(d).toEqual({ ...graded[i], verdict: "close", loss: Math.min(graded[i].loss, 0.4) });
        } else expect(d).toEqual(graded[i]);
      });
      explained += told.filter((d) => d.rule).length;
    }
    expect(explained).toBeGreaterThan(5);
  }, 30_000);
});

describe("what you've seen of a player", () => {
  const hands = playHands(30);
  it("counts only what happened at the table", () => {
    const name = hands[0].names[3];
    const s = seenOf(hands, name);
    expect(s.hands).toBe(hands.filter((h) => h.names.includes(name)).length);
    expect(s.raised).toBeLessThanOrEqual(s.played);
    expect(s.played).toBeLessThanOrEqual(s.hands);
  });
  it("shows cards only from showdowns the player was in", () => {
    for (const name of hands[0].names.slice(1)) {
      for (const x of seenOf(hands, name).shown) {
        const h = hands[x.hand - 1];
        const end = replay(h.record);
        expect(end.showdown).toBe(true);
        expect(end.players[h.names.indexOf(name)].folded).toBe(false);
      }
    }
  });
});

describe("saved progress", () => {
  it("reads files from before the course had practice tables", () => {
    const { practice, ...old } = emptyProgress();
    expect(practice).toEqual({});
    expect(parseProgress(JSON.stringify(old)).practice).toEqual({});
  });
  it("drops labels it doesn't know", () => {
    const p = { ...emptyProgress(), games: [{ id: "a", at: 1, level: 1, net: 0, hands: playHands(1), players: { Ada: "station", Ben: "wizard" }, reads: { Ada: "nope" } }] };
    const [g] = parseProgress(JSON.stringify(p)).games;
    expect(g.players).toEqual({ Ada: "station" });
    expect(g.reads).toEqual({});
  });
});

describe("warm-up", () => {
  const checks = CHAPTERS.flatMap((c) => readLesson(c.slug).check);
  const at = (slug: string, missed: string[] = []) => warmUp({ ...emptyProgress(), missed }, slug, 0, seededRng(5), checks);
  it("is empty on day 1, when there's nothing to repeat", () => {
    expect(at("how-a-hand-works")).toEqual([]);
  });
  it("asks about earlier days only", () => {
    for (const { slug } of CHAPTERS.slice(1)) {
      const day = dayOf(slug);
      const qs = at(slug);
      expect(qs, slug).toHaveLength(WARM_UP_SIZE);
      for (const q of qs) if (q.id) expect(dayOf(q.id.split(":")[0]), slug).toBeLessThan(day);
    }
  });
  it("brings back what was missed", () => {
    const missed = readLesson("position").check[3].id!;
    expect(at("pot-odds", [missed]).map((q) => q.id)).toContain(missed);
  });
});
