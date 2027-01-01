/** What a small or usual bet gains over checking for each kind of hand on one street, estimated and played out. <level> <street> <secs> [part] */
import { seededRng } from "@/engine/rng";
import { rankOf } from "@/engine/cards";
import { act, boardOf, dealHand, potOf, startHand, type Action, type HandState } from "@/engine/table";
import { decide } from "@/opponents/decide";
import { levelById } from "@/opponents/levels";
import { createTable } from "@/opponents/profile";
import { analyse } from "@/strategy/ev";
import { groupOf, textureOf } from "@/strategy/board";
import { TableRead } from "@/strategy/read";
const level = levelById(Number(process.argv[2])), street = Number(process.argv[3]), until = Date.now() + Number(process.argv[4]) * 1000, part = Number(process.argv[5] ?? 0);
const learner = levelById(5).typical;
const rows = new Map<string, number[]>();
const danger = (b: number[]) => { const r = b.map(rankOf); return textureOf(b as any).suited >= 3 || (new Set(r).size === 3 && Math.max(...r) - Math.min(...r) <= 4); };
for (let h = part * 1e6; Date.now() < until; h++) {
  const rng = seededRng(h + 9);
  const table = createTable(rng, level, 9).map((p) => ({ ...p.traits, balanced: false }));
  const setup = dealHand(rng, { stacks: table.map(() => 200), button: h % 9, smallBlind: 1, bigBlind: 2, rake: level.rake });
  const done: Action[] = []; let lead = -1;
  const replay = (runout = setup.runout) => { const s = startHand({ ...setup, runout }); const read = new TableRead(table.map(() => level.typical)); for (const a of done) { read.observe(s, a); act(s, a); } return { s, read }; };
  const { s, read } = replay();
  while (!s.done && s.street <= street) {
    const me = s.toAct, n = s.players.filter((p) => !p.folded).length - 1;
    if (s.street === street && s.currentBet === 0 && n <= 2 && s.players[me].stack > potOf(s)) {
      const g = groupOf(setup.holes[me], boardOf(s));
      {
        const pot = potOf(s), sizes = [Math.max(2, Math.round(pot * 0.33)), Math.max(3, Math.round(pot * 0.6))];
        const a = analyse(s, read, 400, rng, { raises: sizes });
        const ord = (i: number) => (i - s.setup.button - 1 + 9) % 9; const last = s.players.every((p, i) => i === me || p.folded || ord(i) < ord(me));
        const key = `${n} rival${n > 1 ? "s" : ""} ${last ? "last " : "first"} ${g}`;
        const known = new Set([...setup.runout.slice(0, street + 2), ...setup.holes.filter((_, i) => i === me || !s.players[i].folded).flat()]);
        const r = rows.get(key) ?? Array(16).fill(0); rows.set(key, r); 
        for (let k = 0; k < 3; k++) {
          const runout = [...setup.runout], used = new Set(known);
          for (let i = street + 2; i < 5; i++) { do runout[i] = Math.floor(rng() * 52) as any; while (used.has(runout[i])); used.add(runout[i]); }
          const finish = (first: Action) => { const x = replay(runout); const b0 = x.s.players[me].stack; const go = (b: Action) => { x.read.observe(x.s, b); act(x.s, b); }; const luck = seededRng(h * 31 + k); go(first); let folded = 0;
            while (!x.s.done) {  go(decide(x.s as HandState, x.s.toAct === me ? learner : table[x.s.toAct], x.read, luck, 80)); if (x.s.done && x.s.street === street && x.s.players.filter((p) => !p.folded).length === 1) folded = 1; } return [(x.s.players[me].stack - b0) / pot, folded]; };
          const real = [finish({ type: "check" }), finish({ type: "raise", to: sizes[0] }), finish({ type: "raise", to: sizes[1] })];
          r[0]++; for (let i = 0; i < 3; i++) { r[1 + i] += a.options[i].ev / pot; r[4 + i] += real[i][0]; r[7 + i] += real[i][1]; }
          r[10] += (real[1][0] - real[0][0]) ** 2; r[11] += a.foldChance[1]; r[12] += a.foldChance[2]; r[13] += a.calledEquity[2];
        }
      }
    }
    const a = decide(s, table[me], read, rng, 80);
    if (s.street === 0 && a.type === "raise") lead = me;
    read.observe(s, a); act(s, a); done.push(a);
  }
}
for (const [k, r] of [...rows].sort()) { const n = r[0], f = (i: number) => (r[i] / n * 100).toFixed(0).padStart(4); const g = (r[5] - r[4]) / n; console.log(`L${level.id} ${k.padEnd(34)} n ${String(n).padStart(4)} | said check ${f(1)} small ${f(2)} usual ${f(3)} | real check ${f(4)} small ${f(5)} usual ${f(6)} (±${(Math.sqrt((r[10] / n - g * g) / n) * 100 * 1.5).toFixed(0)}) | all fold said ${f(11)} ${f(12)} real ${f(8)} ${f(9)}`); }
