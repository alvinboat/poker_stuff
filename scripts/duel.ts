/**
 * How much more one level wins than another in the same seat, on the same deals.
 *   npx tsx scripts/duel.ts <table level> <level a> <level b> <seconds> <part>   parts 1, 2, 3… can run at the same time
 */
import { seededRng } from "@/engine/rng";
import { act, dealHand, startHand } from "@/engine/table";
import { decide } from "@/opponents/decide";
import { levelById } from "@/opponents/levels";
import { createOpponent, createTable } from "@/opponents/profile";
import { TableRead } from "@/strategy/read";
import type { Traits } from "@/strategy/preflop";
const [fieldLevel, aLevel, bLevel, seconds, part] = process.argv.slice(2).map(Number);
const until = Date.now() + seconds * 1000;
let n = 0, sum = 0, sq = 0, differ = 0, a = 0, b = 0;
for (let deal = part * 1e6; Date.now() < until; deal++) {
  const rng = seededRng(deal + 11);
  const field = createTable(rng, levelById(fieldLevel), 9);
  const hero = deal % 9;
  const one = createOpponent(seededRng(deal + 5), levelById(aLevel));
  const two = createOpponent(seededRng(deal + 5), levelById(bLevel));
  // Same personality, so only the strength differs.
  const style = { looseness: two.traits.looseness, aggression: two.traits.aggression, bluff: two.traits.bluff, stickiness: two.traits.stickiness };
  const setup = dealHand(rng, { stacks: field.map(() => 200), button: (deal * 5) % 9, smallBlind: 1, bigBlind: 2, rake: levelById(fieldLevel).rake });
  const play = (t: Traits) => {
    const s = startHand(setup);
    const read = new TableRead(field.map(() => levelById(fieldLevel).typical));
    while (!s.done) {
      const seat = s.toAct;
      const x = decide(s, seat === hero ? t : field[seat].traits, read, seededRng(deal * 131 + seat * 17 + s.events.length), 100);
      read.observe(s, x);
      act(s, x);
    }
    return s.net[hero] / 2;
  };
  const x = play({ ...one.traits, ...style }), y = play({ ...two.traits, ...style });
  n++; sum += y - x; sq += (y - x) ** 2; a += x; b += y; if (x !== y) differ++;
}
const m = sum / n, se = Math.sqrt((sq / n - m * m) / n);
console.log(`field L${fieldLevel}: L${bLevel} instead of L${aLevel} gains ${(m * 100).toFixed(1)} ± ${(se * 100).toFixed(1)} bb/100 over ${n} hands (${(differ / n * 100).toFixed(0)}% played differently); L${aLevel} ${(a / n * 100).toFixed(1)}, L${bLevel} ${(b / n * 100).toFixed(1)}`);
