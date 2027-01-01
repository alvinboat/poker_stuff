/** Temporary: writes what players really do after the flop, for fitting the range model. <level> <secs> <file> <seed> */
import { appendFileSync, writeFileSync } from "node:fs";
import { seededRng } from "@/engine/rng";
import { comboIndex } from "@/engine/ranges";
import { act, boardOf, dealHand, potOf, startHand } from "@/engine/table";
import { decide } from "@/opponents/decide";
import { levelById } from "@/opponents/levels";
import { createTable } from "@/opponents/profile";
import { boardProfile } from "@/strategy/board";
import { actsBeforeRaiser, hasOnlyCalled, TableRead } from "@/strategy/read";
const level = levelById(Number(process.argv[2])), until = Date.now() + Number(process.argv[3]) * 1000, file = process.argv[4];
writeFileSync(file, "");
let out: string[] = [];
for (let h = Number(process.argv[5] ?? 0) * 1e5; Date.now() < until; h++) {
  const rng = seededRng(h + 991);
  const table = createTable(rng, level, 9).map((p) => ({ ...p.traits, balanced: false }));
  const s = startHand(dealHand(rng, { stacks: table.map(() => 200), button: h % 9, smallBlind: 1, bigBlind: 2, rake: level.rake }));
  const read = new TableRead(table.map(() => level.typical));
  while (!s.done) {
    const me = s.toAct, a = decide(s, table[me], read, rng, 80);
    if (s.street > 0) {
      const id = comboIndex(...s.setup.holes[me]), b = boardProfile(boardOf(s)), p = s.players[me];
      const owed = Math.min(p.stack, s.currentBet - p.bet), pot = potOf(s);
      const size = a.type === "raise" ? (a.to - p.bet) / pot : 0;
      out.push([level.id, s.street, s.players.filter((q) => !q.folded).length > 2 ? 1 : 0, actsBeforeRaiser(s, me) ? 1 : 0, hasOnlyCalled(s, me) ? 1 : 0, p.bet > 0 ? 1 : 0,
        (owed / (pot + owed)).toFixed(3), b.power[id].toFixed(3), b.draw[id].toFixed(3), a.type === "raise" ? 2 : a.type === "fold" ? 0 : 1, size.toFixed(2), b.made[id].toFixed(3), table[me].skill.toFixed(3), table[me].aggression.toFixed(3), table[me].bluff.toFixed(3), table[me].stickiness.toFixed(3)].join(" "));
    }
    read.observe(s, a); act(s, a);
  }
  if (out.length > 5000) { appendFileSync(file, out.join("\n") + "\n"); out = []; }
}
appendFileSync(file, out.join("\n") + "\n");
