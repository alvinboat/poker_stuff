/**
 * Compares the hands opponents really bet and raise with the hands the grader
 * thinks they have. "One pair or worse" is the share that a good two pair beats.
 *   npx tsx scripts/check-ranges.ts <level> [seconds]
 */
import { ALL_COMBOS, comboIndex } from "@/engine/ranges";
import { categoryOf, evaluate } from "@/engine/evaluate";
import { seededRng } from "@/engine/rng";
import { act, boardOf, dealHand, potOf, startHand } from "@/engine/table";
import { decide } from "@/opponents/decide";
import { levelById } from "@/opponents/levels";
import { createTable } from "@/opponents/profile";
import { boardProfile } from "@/strategy/board";
import { actsBeforeRaiser, aggressionChance, hasOnlyCalled, isCrowd, TableRead } from "@/strategy/read";

const level = levelById(Number(process.argv[2]));
const until = Date.now() + Number(process.argv[3] ?? 20) * 1000;
let last: { key: string; chance: number } | null = null;
const rates: Record<string, { n: number; model: number; real: number }> = {};
const rng = seededRng(40 + level.id);
const cells: Record<string, { n: number; real: number; model: number; weakReal: number; weakModel: number }> = {};
let table = createTable(rng, level, 9);
for (let h = 0; Date.now() < until; h++) {
  if (h % 30 === 0) table = createTable(rng, level, 9);
  const s = startHand(dealHand(rng, { stacks: table.map(() => 200), button: h % 9, smallBlind: 1, bigBlind: 2, rake: null }));
  const read = new TableRead(table.map(() => level.typical));
  while (!s.done) {
    const seat = s.toAct;
    if (s.street > 0) {
      // How often they bet or raise at all, whatever the size.
      const board = boardOf(s);
      const { power, draw } = boardProfile(board);
      const w = read.rangeFor(seat, board);
      const facingBet = s.currentBet > s.players[seat].bet;
      const beforeRaiser = actsBeforeRaiser(s, seat);
      let total = 0, bets = 0;
      for (let i = 0; i < 1326; i++) if (w[i]) {
        total += w[i];
        bets += w[i] * aggressionChance(power[i], draw[i], level.typical, { street: s.street, facingBet, wasCalling: hasOnlyCalled(s, seat), beforeRaiser, crowd: isCrowd(s), size: 0.5 });
      }
      last = { key: `${["", "flop", "turn", "river"][s.street]} ${facingBet ? "raise" : beforeRaiser ? "lead" : "bet"}`, chance: bets / total };
    } else last = null;
    const a = decide(s, table[seat].traits, read, rng, 100);
    if (last) {
      const c = (rates[last.key] ??= { n: 0, model: 0, real: 0 });
      c.n++;
      c.model += last.chance;
      c.real += a.type === "raise" ? 1 : 0;
    }
    const board = boardOf(s);
    const street = s.street;
    const facing = s.currentBet > s.players[seat].bet;
    const big = a.type === "raise" && (a.to - s.players[seat].bet) / potOf(s) > 0.6;
    const lead = hasOnlyCalled(s, seat);
    read.observe(s, a);
    act(s, a);
    if (street === 0 || a.type !== "raise") continue;
    const key = `${["", "flop", "turn", "river"][street]} ${facing ? "raise" : lead ? (big ? "big lead" : "small lead") : big ? "big bet" : "small bet"}`;
    const { made } = boardProfile(board);
    const onBoard = categoryOf(evaluate(board));
    const weak = (x: readonly number[]) => categoryOf(evaluate([...x, ...board])) - (onBoard === 1 ? 1 : 0) <= 1;
    const w = read.rangeFor(seat, board);
    let total = 0, model = 0, weakModel = 0;
    for (let i = 0; i < 1326; i++) {
      if (!w[i]) continue;
      total += w[i];
      model += w[i] * made[i];
      if (weak(ALL_COMBOS[i])) weakModel += w[i];
    }
    const hole = s.setup.holes[seat];
    const c = (cells[key] ??= { n: 0, real: 0, model: 0, weakReal: 0, weakModel: 0 });
    c.n++;
    c.real += made[comboIndex(hole[0], hole[1])];
    c.model += model / total;
    c.weakReal += weak(hole) ? 1 : 0;
    c.weakModel += weakModel / total;
  }
}
const pct = (x: number) => (x * 100).toFixed(0);
console.log(`Level ${level.id}: strength (model→real), one pair or worse (model→real)\n` + Object.entries(cells).filter(([, c]) => c.n > 15).sort()
  .map(([k, c]) => `  ${k.padEnd(17)} ${pct(c.model / c.n)}→${pct(c.real / c.n)}  ${pct(c.weakModel / c.n)}→${pct(c.weakReal / c.n)}%  (${c.n})`).join("\n"));
console.log("  how often (model→real): " + Object.entries(rates).filter(([, c]) => c.n > 30).sort().map(([k, c]) => `${k} ${pct(c.model / c.n)}→${pct(c.real / c.n)}%`).join(", "));
