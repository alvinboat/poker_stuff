/** How often players really bet when checked to or first, against what the picture says. <level> <secs> */
import { comboIndex } from "@/engine/ranges"; import { seededRng } from "@/engine/rng"; import { act, boardOf, dealHand, startHand } from "@/engine/table";
import { decide } from "@/opponents/decide"; import { levelById } from "@/opponents/levels"; import { createTable } from "@/opponents/profile";
import { boardProfile } from "@/strategy/board"; import { actsBeforeRaiser, aggressionChance, hasOnlyCalled, isCrowd, TableRead } from "@/strategy/read";
const level = levelById(Number(process.argv[2])), until = Date.now() + Number(process.argv[3]) * 1000, rows = new Map<string, number[]>();
for (let h = 3e6; Date.now() < until; h++) {
  const rng = seededRng(h), table = createTable(rng, level, 9).map((p) => ({ ...p.traits, balanced: false }));
  const s = startHand(dealHand(rng, { stacks: table.map(() => 200), button: h % 9, smallBlind: 1, bigBlind: 2, rake: level.rake })), read = new TableRead(table.map(() => level.typical));
  while (!s.done) {
    const me = s.toAct, a = decide(s, table[me], read, rng, 80);
    if (s.street > 0 && s.currentBet === 0 && !isCrowd(s)) {
      const id = comboIndex(...(s.setup.holes[me] as [never, never])), b = boardProfile(boardOf(s)), ord = (i: number) => (i - s.setup.button - 1 + 9) % 9;
      const last = s.players.every((p, i) => i === me || p.folded || ord(i) < ord(me));
      const w = hasOnlyCalled(s, me), r = actsBeforeRaiser(s, me);
      const said = aggressionChance(b.power[id], b.draw[id], level.typical, { street: s.street, facingBet: false, wasCalling: w, beforeRaiser: r, crowd: false, size: 0.6 });
      const bin = b.power[id] > 0.93 ? "a top" : b.power[id] > 0.85 ? "b good" : b.power[id] > 0.7 ? "c fair" : b.power[id] > 0.4 ? "d weak" : "e none";
      const key = `${"FTR"[s.street - 1]} ${last ? "last " : "first"} ${r ? "beforeRaiser" : w ? "called" : "free"} ${bin}`;
      const x = rows.get(key) ?? [0, 0, 0]; x[0]++; x[1] += a.type === "raise" ? 1 : 0; x[2] += said; rows.set(key, x);
    }
    read.observe(s, a); act(s, a);
  }
}
const g = new Map<string, string[]>(); for (const [k, [n, r, e]] of [...rows].sort()) { const i = k.lastIndexOf(" ", k.length - 6); const head = k.slice(0, i); if (n > 25) g.set(head, [...(g.get(head) ?? []), `${k.slice(i + 1)} ${Math.round(r / n * 100)}/${Math.round(e / n * 100)} (${n})`]); }
for (const [k, v] of g) console.log(`L${level.id} ${k.padEnd(22)} ${v.join("  ")}`);
