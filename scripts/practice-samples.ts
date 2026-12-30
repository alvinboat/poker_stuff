/**
 * Prints sample practice questions, for reading through after a change.
 *   npx tsx scripts/practice-samples.ts <quiz> [how many] [seed]
 */
import { cardsLabel } from "@/engine/cards";
import { seededRng } from "@/engine/rng";
import * as quizzes from "@/practice/quizzes";

const make = quizzes[process.argv[2] as keyof typeof quizzes];
if (!make) throw new Error(`Pick one of: ${Object.keys(quizzes).join(", ")}`);
const count = Number(process.argv[3] ?? 5);
const rng = seededRng(Number(process.argv[4] ?? 1));
let slowest = 0;
let total = 0;
for (let i = 0; i < count; i++) {
  const started = performance.now();
  const { view, question: q } = make(rng);
  const took = performance.now() - started;
  slowest = Math.max(slowest, took);
  total += took;
  const seats = view.seats
    .filter((s) => !s.folded)
    .map((s) => [s.name, s.position, `$${s.stack}`, s.bet ? `bet $${s.bet}` : "", s.cards ? cardsLabel(s.cards) : ""].filter(Boolean).join(" "));
  console.log(`\n${i + 1}. board ${cardsLabel(view.board) || "none"}, pot $${view.pot} | ${seats.join(" | ")}`);
  console.log(`   ${q.text} ${(q.facts ?? []).map((f) => f.join(": ")).join(", ")} ${(q.lines ?? []).join(" / ")}`);
  console.log(`   ${q.choices.map((c, k) => (k === q.answer ? `[${c}]` : c)).join("  ")}`);
  console.log(`   ${q.explain}`);
}
console.log(`\naverage ${Math.round(total / count)} ms, slowest ${Math.round(slowest)} ms`);
