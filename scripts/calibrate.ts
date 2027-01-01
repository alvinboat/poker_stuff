/**
 * Sets the rating scale: runs computer players of known ratings through the
 * same grading the learner gets, and records how much value they give up.
 *   npm run calibrate -- <level> [seconds] [part]   measure one level; parts 0, 1, 2… can run at the same time
 *   npm run calibrate -- merge                      write src/grading/calibration.json
 */
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { seededRng } from "@/engine/rng";
import { act, dealHand, startHand } from "@/engine/table";
import { gradeDecision } from "@/grading/grade";
import { LOSS_CAP } from "@/grading/rating";
import { decide } from "@/opponents/decide";
import { LEVELS, levelById } from "@/opponents/levels";
import { createOpponent, skillFromRating, type Opponent } from "@/opponents/profile";
import { TableRead } from "@/strategy/read";

const ANCHORS = [450, 750, 1050, 1350, 1650, 1950];
const dir = "node_modules/.cache/calibration";
mkdirSync(dir, { recursive: true });

if (process.argv[2] === "merge") {
  const curves: Record<string, [number, number][]> = {};
  for (const { id } of LEVELS) {
    const parts = readdirSync(dir).filter((f) => f === `${id}.json` || f.startsWith(`${id}-`))
      .map((f) => JSON.parse(readFileSync(`${dir}/${f}`, "utf8")) as { rating: number; loss: number; hands: number }[]);
    const raw = ANCHORS.map((rating, i) => {
      const hands = parts.reduce((sum, p) => sum + p[i].hands, 0);
      return { rating, hands, loss: parts.reduce((sum, p) => sum + p[i].loss * p[i].hands, 0) / hands };
    });
    // Neighbours that cross, or are too close to tell apart, become one point. Otherwise a little luck would swing the rating a lot.
    const blocks = raw.map((r) => ({ loss: r.loss * r.hands, hands: r.hands, ratings: [r.rating] }));
    for (let i = 0; i < blocks.length - 1; ) {
      if (blocks[i].loss / blocks[i].hands < (1.25 * blocks[i + 1].loss) / blocks[i + 1].hands) {
        const b = blocks.splice(i + 1, 1)[0];
        blocks[i] = { loss: blocks[i].loss + b.loss, hands: blocks[i].hands + b.hands, ratings: [...blocks[i].ratings, ...b.ratings] };
        i = Math.max(0, i - 1);
      } else i++;
    }
    curves[id] = blocks.map((b) => [
      Math.round(b.ratings.reduce((x, y) => x + y, 0) / b.ratings.length),
      Math.round((b.loss / b.hands) * 1000) / 1000,
    ]);
  }
  writeFileSync("src/grading/calibration.json", JSON.stringify(curves, null, 2) + "\n");
  console.log(curves);
} else {
  const level = levelById(Number(process.argv[2]));
  const until = Date.now() + Number(process.argv[3] ?? 50) * 1000;
  const part = Number(process.argv[4] ?? 0);
  const rng = seededRng(900 + level.id + part * 100);
  const sums = ANCHORS.map(() => ({ loss: 0, sq: 0, hands: 0 }));
  let table: { o: Opponent; anchor: number }[] = [];
  let hands = 0;
  while (Date.now() < until) {
    if (hands % 9 === 0) {
      // Five players of known rating among four who belong at this table.
      table = Array.from({ length: 9 }, (_, i) => {
        if (i % 2 || i === 8) return { o: createOpponent(rng, level, [], i === 1), anchor: -1 };
        const anchor = ((i / 2) + hands / 9) % ANCHORS.length;
        const home = LEVELS[anchor];
        const o = createOpponent(rng, home, [], rng() < 0.2);
        o.traits.skill = skillFromRating(ANCHORS[anchor]);
        // Against weaker players the best play is to use their habits, not to stay balanced.
        if (!level.typical.balanced) o.traits.balanced = false;
        return { o, anchor };
      });
    }
    const s = startHand(dealHand(rng, { stacks: table.map(() => 200), button: hands % 9, smallBlind: 1, bigBlind: 2, rake: level.rake }));
    const read = new TableRead(table.map(() => level.typical));
    const loss = table.map(() => 0);
    while (!s.done) {
      const seat = s.toAct;
      const a = decide(s, table[seat].o.traits, read, rng);
      if (table[seat].anchor >= 0) loss[seat] += Math.min(LOSS_CAP, gradeDecision(s, a, read).loss);
      read.observe(s, a);
      act(s, a);
    }
    table.forEach((t, i) => {
      if (t.anchor < 0) return;
      const x = sums[t.anchor];
      x.loss += loss[i];
      x.sq += loss[i] ** 2;
      x.hands++;
    });
    hands++;
  }
  const rows = sums.map((x, i) => ({ rating: ANCHORS[i], loss: x.loss / x.hands, hands: x.hands }));
  writeFileSync(`${dir}/${level.id}${part ? `-${part}` : ""}.json`, JSON.stringify(rows));
  console.log(`Level ${level.id} (${hands} hands):`, sums.map((x, i) =>
    `${ANCHORS[i]}: ${(x.loss / x.hands).toFixed(3)}±${Math.sqrt((x.sq / x.hands - (x.loss / x.hands) ** 2) / x.hands).toFixed(3)}`).join("  "));
}
