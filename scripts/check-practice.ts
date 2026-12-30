/**
 * Checks practice tables: how long hands take to find, whether the right answers
 * are mixed, and whether good play passes and careless play fails.
 *   npx tsx scripts/check-practice.ts [slug] [hands]
 */
import { cardsLabel } from "@/engine/cards";
import { boardOf, legalActions, positionOf, potOf, type Action } from "@/engine/table";
import { HERO } from "@/game/session";
import { gradeDecision } from "@/grading/grade";
import type { Spot } from "@/practice/finder";
import { RECIPES } from "@/practice/recipes";
import { judge, PracticeRun } from "@/practice/run";

const only = process.argv[2];
const count = Number(process.argv[3] ?? 24);
const verbose = Boolean(process.argv[4]);
for (const [slug, recipe] of Object.entries(RECIPES)) {
  if ((only && only !== "all" && only !== slug) || recipe.kind !== "spots") continue;
  const run = new PracticeRun(slug, 11);
  const times: number[] = [];
  const answers: Record<string, number> = {};
  const passes = { best: 0, passive: 0, fold: 0 };
  let murky = 0;
  for (let i = 0; i < count; i++) {
    const t = performance.now();
    const spot = run.prepare() as Spot;
    times.push(performance.now() - t);
    const s = spot.hand;
    const { kind, gap } = spot.best;
    if (gap < 0.03) murky++;
    answers[kind] = (answers[kind] ?? 0) + 1;
    const legal = legalActions(s);
    const good = (a: Action) => judge(recipe, spot, a, true).good;
    const idle: Action = { type: legal.canCheck ? "check" : "call" };
    const best = gradeDecision(s, idle, spot.read, 0, 1500).best;
    if (good(best)) passes.best++;
    if (good(idle)) passes.passive++;
    if (good(legal.canCheck ? { type: "check" } : { type: "fold" })) passes.fold++;
    if (verbose) {
      const n = s.players.length;
      console.log(`  ${positionOf(HERO, s.setup.button, n)} ${cardsLabel(s.setup.holes[HERO])} on ${cardsLabel(boardOf(s)) || "-"} pot $${potOf(s)} call $${legal.callAmount} stack $${s.players[HERO].stack} vs ${s.players.filter((p, k) => k && !p.folded).length} | best ${kind} ${JSON.stringify(best)} gap ${gap.toFixed(2)}`);
    }
  }
  times.sort((a, b) => a - b);
  const pct = (x: number) => `${Math.round((x / count) * 100)}%`;
  console.log(`${slug}: ${Math.round(times[count >> 1])} ms typical, ${Math.round(times[count - 1])} ms worst | answers ${JSON.stringify(answers)}, unclear ${murky} | passes: best play ${pct(passes.best)}, always call/check ${pct(passes.passive)}, always fold/check ${pct(passes.fold)} (goal ${Math.round((recipe.goal / recipe.count) * 100)}%)`);
}
