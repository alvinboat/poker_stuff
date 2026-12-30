/**
 * Checks that the course works: plays the way someone would who knows only the
 * rules taught by the end of each week, and rates the result like a real game.
 * If following a lesson earned bad marks, the lesson or the grading would be wrong.
 *   npx tsx scripts/follow-course.ts [hands] [level] [week, 0 to 4] [show the worst n decisions]
 */
import { cardsLabel } from "@/engine/cards";
import { seededRng } from "@/engine/rng";
import { historyLines } from "@/game/history";
import { HERO, Session } from "@/game/session";
import { actionWords } from "@/grading/explain";
import { gradeHand, type Decision } from "@/grading/grade";
import { LOSS_CAP, ratingForLoss, type RatedHand } from "@/grading/rating";
import type { LevelId } from "@/opponents/levels";
import { WEEKS } from "./student";

const hands = Number(process.argv[2] ?? 200);
const level = Number(process.argv[3] ?? 3) as LevelId;
const only = process.argv[4] !== undefined && process.argv[4] !== "all" ? [Number(process.argv[4])] : [0, 1, 2, 3, 4];
const show = Number(process.argv[5] ?? 0);

let session: Session | null = null;
for (const week of only) {
  const rng = seededRng(99);
  const rated: RatedHand[] = [];
  const all: { d: Decision; text: string }[] = [];
  let won = 0;
  let voluntary = 0;
  for (let i = 0; i < hands; i++) {
    // A new table every 25 hands, so one odd opponent doesn't decide the result.
    if (i % 25 === 0) session = new Session(level, 1000 + i + level * 77);
    const g = session!;
    g.deal();
    while (!g.hand.done) {
      if (g.waitingForHero) g.apply(WEEKS[week](g.hand, rng));
      else g.stepOpponent();
    }
    won += g.hand.net[HERO] / 2;
    const ds = gradeHand(g.record, HERO, g.level.typical);
    if (ds.length && ds[0].street === 0 && ds[0].action.type !== "fold" && ds[0].action.type !== "check") voluntary++;
    if (ds.length) rated.push({ level, loss: ds.reduce((a, d) => a + Math.min(LOSS_CAP, d.loss), 0) });
    const names = g.seats.map((x) => x.opponent?.name ?? "You");
    for (const d of ds) all.push({ d, text: show ? `${cardsLabel(g.record.setup.holes[HERO])} | ${historyLines(g.hand, names).join("; ")}` : "" });
  }
  const loss = rated.reduce((a, r) => a + r.loss, 0) / rated.length;
  const share = (v: string) => `${Math.round((all.filter(({ d }) => d.verdict === v).length / all.length) * 100)}%`;
  const byStreet = [0, 1, 2, 3].map((st) => (all.filter(({ d }) => d.street === st).reduce((a, { d }) => a + Math.min(LOSS_CAP, d.loss), 0) / rated.length).toFixed(2));
  console.log(
    `week ${week} at level ${level}: rating ${Math.round(ratingForLoss(level, loss))}, gives up ${loss.toFixed(2)} bb a hand (by street ${byStreet.join(" ")}), ` +
    `${share("good")} good, ${share("close")} close, ${share("mistake")} mistake, ${share("big mistake")} big; plays ${Math.round((voluntary / rated.length) * 100)}%, wins ${((won / hands) * 100).toFixed(0)} bb/100`,
  );
  if (show) {
    const kinds = new Map<string, { n: number; loss: number; bad: number }>();
    for (const { d } of all) {
      const k = `street ${d.street}: ${d.action.type} instead of ${d.best.type}`;
      const x = kinds.get(k) ?? { n: 0, loss: 0, bad: 0 };
      kinds.set(k, { n: x.n + 1, loss: x.loss + Math.min(LOSS_CAP, d.loss), bad: x.bad + (d.verdict === "mistake" || d.verdict === "big mistake" ? 1 : 0) });
    }
    for (const [k, x] of [...kinds].sort((a, b) => b[1].loss - a[1].loss).slice(0, 10)) console.log(`  ${k}: ${x.n} times, ${x.loss.toFixed(1)} bb, ${x.bad} called mistakes`);
  }
  for (const { d, text } of all.sort((a, b) => b.d.loss - a.d.loss).slice(0, show)) {
    console.log(`\n  -${d.loss.toFixed(1)} ${d.verdict}, street ${d.street}: ${actionWords(d.action, d.street, d.toCall > 0)}, better ${actionWords(d.best, d.street, d.toCall > 0)}. ${d.why}\n    ${text}`);
  }
}
