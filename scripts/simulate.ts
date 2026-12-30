/**
 * Checks that better opponents really do beat weaker ones.
 * Seats a mixed table with players from two adjacent levels and plays it out.
 *   npm run simulate -- [hands per matchup] [lower level, to run just one matchup]
 */
import { seededRng } from "@/engine/rng";
import { act, dealHand, startHand } from "@/engine/table";
import { decide } from "@/opponents/decide";
import { LEVELS } from "@/opponents/levels";
import { createOpponent, type Opponent } from "@/opponents/profile";
import { TableRead } from "@/strategy/read";

const hands = Number(process.argv[2] ?? 6000);
const only = process.argv[3] ? Number(process.argv[3]) : null;

for (let l = 0; l < LEVELS.length - 1; l++) {
  if (only && LEVELS[l].id !== only) continue;
  const low = LEVELS[l];
  const high = LEVELS[l + 1];
  const rng = seededRng(100 + l);
  const totals = { low: 0, high: 0 };
  const stats = { low: { vpip: 0, pfr: 0, n: 0 }, high: { vpip: 0, pfr: 0, n: 0 } };
  let sq = 0;
  let table: { side: "low" | "high"; o: Opponent }[] = [];
  let showdowns = 0;
  for (let h = 0; h < hands; h++) {
    if (h % 40 === 0) {
      table = Array.from({ length: 8 }, (_, i) => ({
        side: i % 2 ? "high" as const : "low" as const, o: createOpponent(rng, i % 2 ? high : low, [], i < 2),
      }));
    }
    const s = startHand(dealHand(rng, { stacks: table.map(() => 200), button: h % 8, smallBlind: 1, bigBlind: 2, rake: null }));
    const typical = low.typical;
    const read = new TableRead(table.map(() => typical));
    const vol = new Set<number>();
    const raised = new Set<number>();
    while (!s.done) {
      const seat = s.toAct;
      const a = decide(s, table[seat].o.traits, read, rng, 100);
      if (s.street === 0 && (a.type === "call" || a.type === "raise")) vol.add(seat);
      if (s.street === 0 && a.type === "raise") raised.add(seat);
      read.observe(s, a);
      act(s, a);
    }
    if (s.showdown) showdowns++;
    let edge = 0;
    s.net.forEach((net, i) => {
      const side = table[i].side;
      totals[side] += net / 2;
      if (side === "high") edge += net / 2;
      stats[side].n++;
      if (vol.has(i)) stats[side].vpip++;
      if (raised.has(i)) stats[side].pfr++;
    });
    sq += edge * edge;
  }
  const per100 = (x: number) => ((x / (hands * 4)) * 100).toFixed(1);
  const err = (Math.sqrt(sq / hands) / Math.sqrt(hands) / 4) * 100;
  const pct = (a: number, b: number) => ((a / b) * 100).toFixed(0) + "%";
  console.log(
    `Level ${high.id} vs level ${low.id}: ${per100(totals.high)} bb/100 per seat (±${err.toFixed(1)}), showdowns ${pct(showdowns, hands)}; ` +
    `plays/raises: L${low.id} ${pct(stats.low.vpip, stats.low.n)}/${pct(stats.low.pfr, stats.low.n)}, ` +
    `L${high.id} ${pct(stats.high.vpip, stats.high.n)}/${pct(stats.high.pfr, stats.high.n)}`,
  );
}
