/** Temporary: how often each strength of hand bets when it could check, against what the range model assumes. <level> <secs> */
import { seededRng } from "@/engine/rng";
import { comboIndex } from "@/engine/ranges";
import { act, boardOf, dealHand, potOf, startHand } from "@/engine/table";
import { decide } from "@/opponents/decide";
import { levelById } from "@/opponents/levels";
import { createTable } from "@/opponents/profile";
import { boardProfile } from "@/strategy/board";
import { actsBeforeRaiser, aggressionChance, continueChance, hasOnlyCalled, isCrowd, TableRead } from "@/strategy/read";
const level = levelById(Number(process.argv[2])), until = Date.now() + Number(process.argv[3]) * 1000;
const rows = new Map<string, number[][]>(), facing = new Map<string, number[][]>(), mix = new Map<string, number[]>(), seen = [0];
for (let h = 0; Date.now() < until; h++) {
  const rng = seededRng(h + 77);
  const table = createTable(rng, level, 9).map((p) => ({ ...p.traits, balanced: false }));
  const s = startHand(dealHand(rng, { stacks: table.map(() => 200), button: h % 9, smallBlind: 1, bigBlind: 2, rake: level.rake }));
  const read = new TableRead(table.map(() => level.typical));
  while (!s.done) {
    const me = s.toAct, a = decide(s, table[me], read, rng, 80);
    if (s.street > 0 && s.currentBet === 0) {
      const live = s.players.filter((p) => !p.folded).length;
      const id = comboIndex(...s.setup.holes[me]), b = boardProfile(boardOf(s));
      const ctx = { street: s.street, facingBet: false, wasCalling: hasOnlyCalled(s, me), beforeRaiser: actsBeforeRaiser(s, me), crowd: isCrowd(s), size: 0.6 };
      const raiser = ctx.beforeRaiser ? "waits" : live > 2 ? "crowd" : "free ";
      const key = `${["", "flop ", "turn ", "river"][s.street]} ${raiser}`;
      const row = rows.get(key) ?? Array.from({ length: 10 }, () => [0, 0, 0]);
      rows.set(key, row);
      const r = row[Math.min(9, Math.floor(b.power[id] * 10))];
      r[0]++; r[1] += a.type === "raise" ? 1 : 0; r[2] += aggressionChance(b.power[id], b.draw[id], level.typical, ctx);
    }
    if (s.street > 0 && s.currentBet > 0) {
      const id = comboIndex(...s.setup.holes[me]), b = boardProfile(boardOf(s)), p = s.players[me];
      const owed = Math.min(p.stack, s.currentBet - p.bet), price = owed / (potOf(s) + owed), t = level.typical;
      const ctx = { street: s.street, facingBet: true, wasCalling: hasOnlyCalled(s, me), beforeRaiser: false, crowd: isCrowd(s), size: 0.6 };
      const key = `${["", "flop ", "turn ", "river"][s.street]} ${p.bet > 0 ? "raised    " : price < 0.22 ? "small bet " : price < 0.3 ? "medium bet" : "big bet   "}`;
      const r = (facing.get(key) ?? facing.set(key, Array.from({ length: 10 }, () => [0, 0, 0, 0, 0])).get(key)!)[Math.min(9, Math.floor(b.power[id] * 10))];
      const raises = aggressionChance(b.power[id], b.draw[id], t, ctx), goes = continueChance(b.power[id], price, s.street, t, { facingRaise: p.bet > 0 });
      r[0]++; r[1] += a.type === "fold" ? 0 : 1; r[2] += raises + (1 - raises) * goes; r[3] += a.type === "raise" ? 1 : 0; r[4] += raises;
      if (a.type !== "fold") seen[0]++;
    }
    if (s.street > 0 && a.type === "raise" && s.currentBet === 0) {
      // What a bet is made of, against what the others believe.
      const id = comboIndex(...s.setup.holes[me]), made = boardProfile(boardOf(s)).made[id];
      const k = `${["", "flop ", "turn ", "river"][s.street]} ${s.players.filter((p) => !p.folded).length > 2 ? "crowd" : "two  "}`;
      const m = mix.get(k) ?? mix.set(k, [0, 0, 0, 0]).get(k)!;
      m[made < 0.5 ? 0 : made < 0.75 ? 1 : made < 0.9 ? 2 : 3]++;
    }
    read.observe(s, a); act(s, a);
  }
}
console.log(`Level ${level.id}: bets, real/assumed %, by strength 0-10%, 10-20%, ...`);
for (const [k, row] of [...rows].sort()) console.log(k, row.map(([n, a, b]) => (n > 20 ? `${Math.round(a / n * 100)}/${Math.round(b / n * 100)}` : "-").padStart(6)).join(" "));

console.log("  facing a bet: goes on, real/assumed %, then raises");
for (const [k, row] of [...facing].sort()) {
  console.log(k, row.map(([n, a, b]) => (n > 20 ? `${Math.round(a / n * 100)}/${Math.round(b / n * 100)}` : "-").padStart(7)).join(" "));
  console.log("      raises    ", row.map(([n, , , a, b]) => (n > 20 ? `${Math.round(a / n * 100)}/${Math.round(b / n * 100)}` : "-").padStart(7)).join(" "));
}
for (const [k, m] of [...mix].sort()) { const n = m.reduce((a, b) => a + b); console.log(`  a ${k} bet is: nothing ${Math.round(m[0] / n * 100)}%, weak pair ${Math.round(m[1] / n * 100)}%, good ${Math.round(m[2] / n * 100)}%, very good ${Math.round(m[3] / n * 100)}% (${n})`); }
