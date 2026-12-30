/**
 * Shows how verdicts spread for players of different strength at one table.
 *   npx tsx scripts/check-verdicts.ts <level> [hands]
 */
import { act, startHand, dealHand } from "@/engine/table";
import { seededRng } from "@/engine/rng";
import { gradeDecision, VERDICTS } from "@/grading/grade";
import { decide } from "@/opponents/decide";
import { LEVELS, levelById } from "@/opponents/levels";
import { createOpponent } from "@/opponents/profile";
import { TableRead } from "@/strategy/read";

const level = levelById(Number(process.argv[2]));
const hands = Number(process.argv[3] ?? 700);
for (const home of [LEVELS[0], LEVELS[2], LEVELS[4]]) {
  const rng = seededRng(3);
  const counts = { before: [0, 0, 0, 0], after: [0, 0, 0, 0] };
  for (let h = 0; h < hands; h++) {
    const table = Array.from({ length: 9 }, (_, i) => createOpponent(rng, i ? level : home));
    const s = startHand(dealHand(rng, { stacks: table.map(() => 200), button: h % 9, smallBlind: 1, bigBlind: 2, rake: level.rake }));
    const read = new TableRead(table.map(() => level.typical));
    while (!s.done) {
      const a = decide(s, table[s.toAct].traits, read, rng, 80);
      if (s.toAct === 0) counts[s.street ? "after" : "before"][VERDICTS.indexOf(gradeDecision(s, a, read, 0, 800).verdict)]++;
      read.observe(s, a);
      act(s, a);
    }
  }
  const show = (c: number[]) => VERDICTS.map((v, i) => `${v} ${Math.round((c[i] / c.reduce((a, b) => a + b, 0)) * 100)}%`).join(", ");
  console.log(`At level ${level.id}, a level ${home.id} player: before the flop ${show(counts.before)} | after ${show(counts.after)}`);
}
