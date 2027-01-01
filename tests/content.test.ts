import solved from "../content/solved.json";
import { readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { annotateHtml, makeMatcher } from "@/content/annotate";
import { fillFigures } from "@/content/figures";
import { readGlossary, readLesson } from "@/content/lessons";
import { CHAPTERS, DRILLS } from "@/content/titles";
import { verifyLesson } from "@/content/verify";
import { RECIPES } from "@/practice/recipes";

describe("lessons", () => {
  it("has a file for each chapter and no extras", () => {
    expect(readdirSync("content/lessons").sort()).toEqual(CHAPTERS.map((c) => `${c.slug}.md`).sort());
    expect(CHAPTERS).toHaveLength(30);
    for (const c of CHAPTERS) for (const d of c.drills) expect(DRILLS.map((x) => x.id)).toContain(d);
  });

  for (const { slug } of CHAPTERS) {
    it(`${slug}: is complete and its answers check out`, () => {
      const l = readLesson(slug);
      expect(l.blocks.filter((b) => b.type === "hand").length).toBeGreaterThanOrEqual(4);
      expect(l.remember.length).toBeGreaterThanOrEqual(3);
      expect(l.check.length).toBeGreaterThanOrEqual(12);
      expect(RECIPES[slug], "practice table").toBeDefined();
      expect(verifyLesson(l)).toEqual([]);
    });
  }

  it("can’t be passed by guessing from the place or length of an answer", () => {
    const three = CHAPTERS.flatMap((c) => readLesson(c.slug).check).filter((q) => q.choices.length === 3);
    const by = (order: (a: string, b: string) => number) => three.filter((q) => [...q.choices].sort(order)[0] === q.choices[q.answer]).length / three.length;
    for (const k of [0, 1, 2]) expect(three.filter((q) => q.answer === k).length / three.length).toBeLessThan(0.42);
    // Most people who guess pick the longest answer, because it sounds the most careful.
    expect(by((a, b) => b.length - a.length)).toBeLessThan(0.4);
    expect(by((a, b) => a.length - b.length)).toBeLessThan(0.4);
  });

  it("works figures out from the engine", () => {
    expect(fillFigures("{{outs 9 47 2}} {{need 150 50}} {{folds 50 100}}")).toBe("35% 25% 33%");
    expect(() => fillFigures("{{nope 1}}")).toThrow();
  });
});

describe("glossary", () => {
  const terms = readGlossary();
  it("has at least 250 complete entries linked to real days", () => {
    expect(terms.length).toBeGreaterThanOrEqual(250);
    expect(new Set(terms.map((t) => t.id)).size).toBe(terms.length);
    for (const t of terms) {
      expect(t.def && t.say, t.term).toBeTruthy();
      expect(CHAPTERS.map((c) => c.slug), t.term).toContain(t.chapter);
    }
  });
  it("gives every name and spelling to one term only", () => {
    const names = terms.flatMap((t) => [...new Set([t.term, ...t.also].map((w) => w.toLowerCase()))]);
    expect(names.filter((n, i) => names.indexOf(n) !== i)).toEqual([]);
  });
  it("marks the first use of a term, outside tags and headings", () => {
    const html = annotateHtml("<h2>Pot odds</h2><p>Your pot odds and pot odds again.</p>", makeMatcher(terms));
    expect(html).toBe('<h2>Pot odds</h2><p>Your <span class="term" tabindex="0" data-term="pot-odds">pot odds</span> and pot odds again.</p>');
  });
});

it("says in words what the solved flops say in numbers", () => {
  const flop = (name: keyof typeof solved) => solved[name];
  // "About two times in three" on K72, "more than half the time" when the flop suits the raiser.
  expect(1 - flop("Kh7d2c").check).toBeCloseTo(2 / 3, 1);
  expect(1 - flop("Qs7d3c").check).toBeGreaterThan(0.5);
  // "About one time in four" when it suits the caller.
  for (const f of ["Jc8s3d", "9h8h3c", "8h7h6c"] as const) expect(Math.abs(1 - flop(f).check - 0.25)).toBeLessThan(0.06);
  // The big blind raises a small bet "about one time in seven".
  const raises = (["Kh7d2c", "Qs7d3c", "Jc8s3d", "10s6d2c", "Kh8h3c", "Jh8h3c", "9h8h3c", "8h7h6c"] as const).map((f) => flop(f).vsSmall[2]);
  expect(raises.reduce((a, x) => a + x, 0) / raises.length).toBeCloseTo(1 / 7, 1);
  // After a re-raise: most flops, mostly small, but not the low connected ones.
  for (const f of ["Kh7d2c re-raised", "Jh8h3c re-raised"] as const) expect(flop(f).small).toBeGreaterThan(0.5);
  expect(1 - flop("9c8d6s re-raised").check).toBeLessThan(0.25);
  // Every flop is solved closely enough to quote.
  for (const f of Object.values(solved)) expect(f.gain).toBeLessThan(0.01);
});
