import { readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { annotateHtml, makeMatcher } from "@/content/annotate";
import { fillFigures } from "@/content/figures";
import { readGlossary, readLesson } from "@/content/lessons";
import { CHAPTERS, DRILLS } from "@/content/titles";
import { makeSpot } from "@/drills/generate";
import { parseCards } from "@/engine/cards";
import { equityOf, requiredEquity } from "@/engine/equity";
import { evaluate } from "@/engine/evaluate";
import { handClass } from "@/engine/ranges";
import type { Position } from "@/engine/table";
import { chartAnswer } from "@/grading/grade";
import { drawOuts } from "@/strategy/board";

describe("lessons", () => {
  it("has a file for each chapter and no extras", () => {
    expect(readdirSync("content/lessons").sort()).toEqual(CHAPTERS.map((c) => `${c.slug}.md`).sort());
    expect(CHAPTERS).toHaveLength(16);
    for (const c of CHAPTERS) for (const d of c.drills) expect(DRILLS.map((x) => x.id)).toContain(d);
  });

  for (const { slug } of CHAPTERS) {
    it(`${slug}: reads cleanly and its answers check out`, () => {
      const l = readLesson(slug);
      const hands = l.blocks.filter((b) => b.type === "hand");
      expect(hands.length).toBeGreaterThanOrEqual(3);
      expect(l.check.length).toBeGreaterThanOrEqual(5);
      expect(JSON.stringify(l)).not.toMatch(/\{\{|NaN|undefined/);
      for (const { question: q } of [...hands, ...l.check.map((question) => ({ question }))]) {
        const cards = [...(q.hole ?? []), ...(q.board ?? []), ...(q.hands ?? []).flatMap((h) => h.cards)];
        expect(new Set(cards).size, q.text).toBe(cards.length);
        expect(new Set(q.choices).size, q.text).toBe(q.choices.length);
      }
      for (const b of hands) {
        const q = b.question;
        const said = q.choices[q.answer];
        const [kind, ...args] = (b.verify ?? "").split(" ");
        if (kind === "winner") {
          const [a, c] = q.hands!.map((h) => evaluate([...h.cards, ...q.board!]));
          expect(said, q.text).toBe(a > c ? "You" : a < c ? "Them" : "Split pot");
        } else if (kind === "outs") {
          expect(Number(said), q.text).toBe(drawOuts(q.hole!, q.board!));
        } else if (kind === "price") {
          const [pot, bet] = args.slice(0, 2).map(Number);
          const equity = equityOf([q.hole!, parseCards(args[2])], q.board!)[0];
          expect(said, q.text).toBe(equity > requiredEquity(pot + bet, bet) ? "Call" : "Fold");
        } else if (kind === "chart") {
          const [type, seat, raiser] = args as ["open" | "raised" | "limped", Position, Position?];
          const answer = chartAnswer(handClass(q.hole![0], q.hole![1]), makeSpot(type, seat, raiser ?? null, 2));
          expect(said.split(" ")[0].toLowerCase(), q.text).toBe(answer);
        } else expect(b.verify, q.text).toBeUndefined();
      }
    });
  }

  it("doesn't give the answer away by its place in the list", () => {
    const all = CHAPTERS.flatMap(({ slug }) => {
      const l = readLesson(slug);
      return [...l.check, ...l.blocks.flatMap((b) => (b.type === "hand" ? [b.question] : []))];
    });
    const first = all.filter((q) => q.answer === 0).length / all.length;
    expect(first).toBeGreaterThan(0.25);
    expect(first).toBeLessThan(0.5);
  });

  it("works figures out from the engine", () => {
    expect(fillFigures("{{outs 9 47 2}} {{need 150 50}} {{folds 50 100}}")).toBe("35% 25% 33%");
    expect(() => fillFigures("{{nope 1}}")).toThrow();
  });
});

describe("glossary", () => {
  const terms = readGlossary();
  it("has about 100 complete entries linked to real chapters", () => {
    expect(terms.length).toBeGreaterThanOrEqual(95);
    expect(new Set(terms.map((t) => t.id)).size).toBe(terms.length);
    for (const t of terms) {
      expect(t.def && t.say, t.term).toBeTruthy();
      expect(CHAPTERS.map((c) => c.slug), t.term).toContain(t.chapter);
    }
  });
  it("marks the first use of a term, outside tags and headings", () => {
    const html = annotateHtml("<h2>Pot odds</h2><p>Your pot odds and pot odds again.</p>", makeMatcher(terms));
    expect(html).toBe('<h2>Pot odds</h2><p>Your <span class="term" tabindex="0" data-term="pot-odds">pot odds</span> and pot odds again.</p>');
  });
});
