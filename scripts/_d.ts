/**
 * Prints sample drill questions with their answers, for reading through after a change.
 *   npx tsx scripts/_d.ts [drill id] [how many]
 */
import { DRILLS, type DrillId } from "@/content/titles";
import { makeQuestion } from "@/drills/generate";
import { cardsLabel } from "@/engine/cards";
import { seededRng } from "@/engine/rng";

const only = process.argv[2];
const count = Number(process.argv[3] ?? 5);
const ids: DrillId[] = DRILLS.map((d) => d.id).filter((id) => !only || id === only);
if (!ids.length) throw new Error(`No drill called "${only}". Try: ${DRILLS.map((d) => d.id).join(", ")}`);

for (const id of ids) {
  const rng = seededRng(3);
  console.log(`\n${id}`);
  for (let i = 0; i < count; i++) {
    const q = makeQuestion(id, rng);
    const cards = [
      q.hole && `you hold ${cardsLabel(q.hole)}`,
      ...(q.hands ?? []).map((h) => `${h.label} ${cardsLabel(h.cards)}`),
      q.board && `board ${cardsLabel(q.board)}`,
      ...(q.facts ?? []).map(([k, v]) => `${k}: ${v}`),
      ...(q.lines ?? []),
    ].filter(Boolean);
    console.log(`- ${q.text} [${cards.join("; ")}]\n  ${q.choices[q.answer]}. ${q.explain}`);
  }
}
