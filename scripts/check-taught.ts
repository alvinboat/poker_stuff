/**
 * Sits the rule-following student at each practice table. If following the lesson
 * doesn't reach the goal, the table is testing something that isn't taught.
 *   npx tsx scripts/check-taught.ts [slug, or all] [hands] [show]
 */
import { cardsLabel } from "@/engine/cards";
import { seededRng } from "@/engine/rng";
import { boardOf, legalActions, positionOf, potOf } from "@/engine/table";
import { CHAPTERS, PARTS } from "@/content/titles";
import { HERO } from "@/game/session";
import { actionWords } from "@/grading/explain";
import type { Spot } from "@/practice/finder";
import { RECIPES } from "@/practice/recipes";
import { judge, PracticeRun } from "@/practice/run";
import { groupOf } from "@/practice/taught";
import { WEEKS } from "./student";

const only = process.argv[2] ?? "all";
const count = Number(process.argv[3] ?? 30);
const show = Boolean(process.argv[4]);
for (const c of CHAPTERS) {
  const recipe = RECIPES[c.slug];
  if (recipe?.kind !== "spots" || (only !== "all" && only !== c.slug)) continue;
  const run = new PracticeRun(c.slug, 21);
  const rng = seededRng(4);
  const misses = new Map<string, number>();
  let good = 0;
  for (let i = 0; i < count; i++) {
    const spot = run.prepare() as Spot;
    const s = spot.hand;
    const action = WEEKS[1 + PARTS.findIndex((p) => p.chapters.includes(c))](s, rng);
    const f = judge(recipe, spot, action, true);
    if (f.good) good++;
    else {
      const k = `${action.type}, wanted ${f.decision.best.type}`;
      misses.set(k, (misses.get(k) ?? 0) + 1);
      if (show) {
        const legal = legalActions(s);
        const kind = s.street ? groupOf(s.setup.holes[HERO], boardOf(s)) : positionOf(HERO, s.setup.button, s.players.length);
        console.log(`  ${cardsLabel(s.setup.holes[HERO])} (${kind}) on ${cardsLabel(boardOf(s)) || "-"}, pot $${potOf(s)}, $${legal.callAmount} to call, $${s.players[HERO].stack} behind, ${s.players.filter((p, k) => k !== HERO && !p.folded).length} opponents. Did: ${actionWords(action, s.street, legal.callAmount > 0)}. ${f.note}`);
      }
    }
  }
  const pass = good / count;
  console.log(`${pass * recipe.count >= recipe.goal ? "  " : "XX"} ${c.slug}: ${Math.round(pass * 100)}% by following the lessons, goal ${Math.round((recipe.goal / recipe.count) * 100)}% | ${[...misses].sort((a, b) => b[1] - a[1]).map(([k, n]) => `${n}x ${k}`).join("; ")}`);
}
