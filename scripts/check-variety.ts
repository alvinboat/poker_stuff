/**
 * Checks that opponents are hard to predict.
 *   npx tsx scripts/check-variety.ts <level> [seconds]
 * "Same spot": one player, same cards, same betting, asked 30 times. How often is the usual play made?
 * "Sizes": what the size of a first bet says about the hand behind it. A tough player's sizes should say little.
 */
import { seededRng } from "@/engine/rng";
import { act, dealHand, legalActions, potOf, startHand, type Action } from "@/engine/table";
import { decide } from "@/opponents/decide";
import { levelById } from "@/opponents/levels";
import { createTable } from "@/opponents/profile";
import { boardProfile } from "@/strategy/board";
import { boardOf } from "@/engine/table";
import { comboIndex } from "@/engine/ranges";
import { TableRead } from "@/strategy/read";

const level = levelById(Number(process.argv[2]));
const until = Date.now() + Number(process.argv[3] ?? 50) * 1000;
const rng = seededRng(77);
const TIMES = 30;
const streets = ["before the flop", "flop", "turn", "river"];
const same = streets.map(() => ({ spots: 0, usual: 0, fixed: 0, amounts: 0, betting: 0 }));
const SIZES = ["under 45%", "45–80%", "over 80%"];
const sizes: Record<string, { n: number; strength: number; strong: number; air: number }> = {};
let table = createTable(rng, level, 9);
for (let hand = 0; Date.now() < until; hand++) {
  if (hand % 20 === 0) table = createTable(rng, level, 9);
  const s = startHand(dealHand(rng, { stacks: table.map(() => 200), button: hand % 9, smallBlind: 1, bigBlind: 2, rake: level.rake }));
  const read = new TableRead(table.map(() => level.typical));
  while (!s.done) {
    const seat = s.toAct;
    const pot = potOf(s);
    const traits = table[seat].traits;
    const a = decide(s, traits, read, rng);
    // Folds of hopeless hands before the flop are meant to be automatic, so only real choices are replayed.
    if (rng() < (s.street ? 0.25 : 0.06)) {
      const again: Action[] = Array.from({ length: s.street >= 2 && traits.balanced ? 1 : TIMES }, () => decide(s, traits, read, rng));
      if (again.length === TIMES) {
        const count = (k: string) => again.filter((x) => x.type === k).length;
        const kinds = ["fold", "check", "call", "raise"].map(count);
        if (s.street || count("fold") < TIMES) {
          const q = same[s.street];
          q.spots++;
          q.usual += Math.max(...kinds) / TIMES;
          if (Math.max(...kinds) >= TIMES - 1) q.fixed++;
          if (count("raise") >= 10) {
            q.betting++;
            q.amounts += new Set(again.flatMap((x) => (x.type === "raise" ? [x.to] : []))).size;
          }
        }
      }
    }
    if (a.type === "raise" && s.street > 0 && legalActions(s).canCheck) {
      const f = (a.to - s.players[seat].bet) / pot;
      const [x, y] = s.setup.holes[seat];
      const made = boardProfile(boardOf(s)).power[comboIndex(x, y)];
      const q = (sizes[`${streets[s.street]} ${SIZES[f < 0.45 ? 0 : f <= 0.8 ? 1 : 2]}`] ??= { n: 0, strength: 0, strong: 0, air: 0 });
      q.n++;
      q.strength += made;
      if (made > 0.9) q.strong++;
      if (made < 0.5) q.air++;
    }
    read.observe(s, a);
    act(s, a);
  }
}
const pc = (x: number, n: number) => `${Math.round((x / Math.max(1, n)) * 100)}%`;
console.log(`Level ${level.id}, same spot:`, same.map((q, i) => q.spots ? `${streets[i]} usual play ${pc(q.usual, q.spots)}, never varies ${pc(q.fixed, q.spots)}, ${(q.amounts / Math.max(1, q.betting)).toFixed(1)} amounts` : "").filter(Boolean).join(" | "));
for (const st of streets.slice(1)) {
  console.log(`  ${st} bets:`, SIZES.map((z) => sizes[`${st} ${z}`] && `${z} (${sizes[`${st} ${z}`].n}): strong ${pc(sizes[`${st} ${z}`].strong, sizes[`${st} ${z}`].n)}, air ${pc(sizes[`${st} ${z}`].air, sizes[`${st} ${z}`].n)}`).filter(Boolean).join(" | "));
}
