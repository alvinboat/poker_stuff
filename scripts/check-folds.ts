/** Compares how often the grader thinks everyone will fold to a bet with how often they really do. */
import { seededRng } from "@/engine/rng";
import { act, dealHand, startHand, potOf, legalActions } from "@/engine/table";
import { decide } from "@/opponents/decide";
import { levelById } from "@/opponents/levels";
import { createTable } from "@/opponents/profile";
import { analyse } from "@/strategy/ev";
import { TableRead } from "@/strategy/read";

const level = levelById(Number(process.argv[2]));
const until = Date.now() + Number(process.argv[3] ?? 25) * 1000;
const rng = seededRng(70 + level.id);
const cells: Record<string, { n: number; said: number; did: number }> = {};
let table = createTable(rng, level, 9);
for (let h = 0; Date.now() < until; h++) {
  if (h % 30 === 0) table = createTable(rng, level, 9);
  const s = startHand(dealHand(rng, { stacks: table.map(() => 200), button: h % 9, smallBlind: 1, bigBlind: 2, rake: null }));
  const read = new TableRead(table.map(() => level.typical));
  let open: { keys: string[]; said: number; seat: number } | null = null;
  while (!s.done) {
    const seat = s.toAct;
    const a = decide(s, table[seat].traits, read, rng, 100);
    if (open && (a.type === "call" || a.type === "raise")) {
      for (const k of open.keys) { const c = (cells[k] ??= { n: 0, said: 0, did: 0 }); c.n++; c.said += open.said; }
      open = null;
    }
    if (s.street > 0 && a.type === "raise") {
      const facing = legalActions(s).callAmount > 0;
      const live = s.players.filter((p) => !p.folded).length;
      const size = (a.to - s.players[seat].bet) / potOf(s);
      const said = analyse(s, read, 300, rng, { raises: [a.to] }).foldChance.at(-1)!;
      open = { seat, said, keys: [`${facing ? "raise" : "bet"} street ${s.street}`, live === 2 ? "heads-up" : "multiway", size < 0.45 ? "small" : size < 0.8 ? "medium" : size < 1.3 ? "large" : "overbet"] };
    }
    read.observe(s, a);
    act(s, a);
  }
  if (open) for (const k of open.keys) { const c = (cells[k] ??= { n: 0, said: 0, did: 0 }); c.n++; c.said += open.said; c.did++; }
}
console.log(`Level ${level.id}  ` + Object.entries(cells).sort().map(([k, c]) => `${k}: ${(c.said / c.n * 100).toFixed(0)}→${(c.did / c.n * 100).toFixed(0)}% (${c.n})`).join(" | "));
