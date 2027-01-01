/**
 * Compares the estimated value of betting over checking with what happens when both are played out on the same deals.
 *   npx tsx scripts/check-estimates.ts <level> [seconds] [part]
 */
import { seededRng } from "@/engine/rng";
import { act, boardOf, dealHand, potOf, startHand, type Action, type HandState } from "@/engine/table";
import { decide } from "@/opponents/decide";
import { levelById } from "@/opponents/levels";
import { createTable } from "@/opponents/profile";
import { analyse } from "@/strategy/ev";
import { TableRead } from "@/strategy/read";

const level = levelById(Number(process.argv[2]));
const until = Date.now() + Number(process.argv[3] ?? 60) * 1000;
const part = Number(process.argv[4] ?? 0);
const learner = levelById(5).typical;
const STREETS = ["", "flop", "turn", "river"];
const HANDS: [string, number][] = [["very strong", 0.95], ["strong", 0.85], ["medium", 0.6], ["weak", 0]];
const rows = new Map<string, { n: number; said: [number, number]; real: [number, number]; sq: number }>();

for (let h = part * 1e6; Date.now() < until; h++) {
  const rng = seededRng(h + 5);
  // Shifts in skill matter more here than the cost of working out balanced play on every street.
  const table = createTable(rng, level, 9).map((p) => ({ ...p.traits, balanced: false }));
  const setup = dealHand(rng, { stacks: table.map(() => 200), button: h % 9, smallBlind: 1, bigBlind: 2, rake: level.rake });
  const done: Action[] = [];
  const replay = (runout = setup.runout) => {
    const s = startHand({ ...setup, runout });
    const read = new TableRead(table.map(() => level.typical));
    for (const a of done) { read.observe(s, a); act(s, a); }
    return { s, read };
  };
  const { s, read } = replay();
  while (!s.done) {
    const me = s.toAct;
    const live = s.players.filter((p) => !p.folded).length;
    if (s.street > 0 && s.currentBet === 0 && live === 2 && s.players[me].stack > 40) {
      const pot = potOf(s);
      const to = Math.max(2, Math.round(pot * 0.67));
      if (to < s.players[me].stack) {
        const a = analyse(s, read, 400, rng, { raises: [to] });
        const n = s.players.length, order = (i: number) => (i - s.setup.button - 1 + n) % n;
        const foe = s.players.findIndex((p, i) => i !== me && !p.folded);
        const where = `${STREETS[s.street]} ${order(me) < order(foe) ? "first" : "last "} ${HANDS.find(([, x]) => a.made >= x)![0]}`;
        // The cards still to come are dealt again, so one lucky card doesn't count twice.
        const seen = boardOf(s).length;
        const known = new Set([...setup.runout.slice(0, seen), ...setup.holes[me], ...setup.holes[foe]]);
        const runout = [...setup.runout];
        for (let i = seen; i < 5; i++) { do runout[i] = Math.floor(rng() * 52); while (known.has(runout[i])); known.add(runout[i]); }
        const finish = (first: Action) => {
          const x = replay(runout);
          const before = x.s.players[me].stack;
          const go = (b: Action) => { x.read.observe(x.s, b); act(x.s, b); };
          const luck = seededRng(h * 31 + s.events.length);
          go(first);
          while (!x.s.done) go(decide(x.s as HandState, x.s.toAct === me ? learner : table[x.s.toAct], x.read, luck, 80));
          return x.s.players[me].stack - before;
        };
        const real = [finish({ type: "check" }) / 2, finish({ type: "raise", to }) / 2];
        const r = rows.get(where) ?? { n: 0, said: [0, 0], real: [0, 0], sq: 0 };
        rows.set(where, r);
        r.n++; r.sq += (real[1] - real[0]) ** 2;
        for (const i of [0, 1]) { r.said[i] += a.options[i].ev / 2; r.real[i] += real[i]; }
      }
    }
    const a = decide(s, table[me], read, rng, 80);
    read.observe(s, a);
    act(s, a);
    done.push(a);
  }
}
console.log(`Level ${level.id}: what betting two thirds of the pot gains over checking, heads-up, in big blinds`);
for (const st of ["flop", "turn", "river"]) for (const pos of ["first", "last "]) for (const [hand] of HANDS) {
  const r = rows.get(`${st} ${pos} ${hand}`);
  if (!r) continue;
  const [said, real] = [r.said, r.real].map(([check, bet]) => ({ check: check / r.n, bet: bet / r.n, gain: (bet - check) / r.n }));
  const show = (x: number) => x.toFixed(1).padStart(5);
  console.log(`  ${`${st} ${pos} ${hand}`.padEnd(24)} gain ${show(said.gain)} estimated, ${show(real.gain)} ± ${Math.sqrt((r.sq / r.n - real.gain ** 2) / r.n).toFixed(1)} played out | check ${show(said.check)}, ${show(real.check)} | bet ${show(said.bet)}, ${show(real.bet)}  (${r.n})`);
}
