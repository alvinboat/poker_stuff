/** Temporary: what checking the flop costs compared with betting, by playing the hand out. <level> <n> <seat> <board> <line> <hand>... */
import { parseCards } from "@/engine/cards";
import { RangeSampler } from "@/engine/equity";
import { ALL_COMBOS } from "@/engine/ranges";
import { randomInt, seededRng } from "@/engine/rng";
import { act, boardOf, potOf, startHand, type Action, type Position } from "@/engine/table";
import { parseLine, stageHand } from "@/content/worked";
import { decide } from "@/opponents/decide";
import { levelById, type LevelId } from "@/opponents/levels";
import { TableRead } from "@/strategy/read";
const [lv, count, seat, board, line, ...hands] = process.argv.slice(2);
const level = levelById(Number(lv) as LevelId), good = { ...levelById(5).typical };
void parseCards;
for (const hole of hands) {
  const setup = stageHand({ you: seat as Position, hole, board });
  const play = (holes: typeof setup.holes, runout: typeof setup.runout, first: number | null, seed: number) => {
    const s = startHand({ ...setup, holes, runout });
    const read = new TableRead(setup.stacks.map(() => level.typical));
    const go = (a: Action) => { read.observe(s, a); act(s, a); };
    for (const a of parseLine(line)) go(a);
    const me = s.toAct, before = s.players[me].stack, pot = potOf(s);
    go(first === null ? { type: "check" } : { type: "raise", to: Math.round(first * pot) });
    const rng = seededRng(seed);
    while (!s.done) go(decide(s, s.toAct === me ? good : { ...level.typical, balanced: false }, read, rng, 90));
    return s.players[me].stack - before;
  };
  const s0 = startHand(setup);
  const read = new TableRead(setup.stacks.map(() => level.typical));
  for (const a of parseLine(line)) { read.observe(s0, a); act(s0, a); }
  const me = s0.toAct, foe = s0.players.findIndex((p, i) => i !== me && !p.folded);
  const dead = [...setup.holes[me], ...boardOf(s0)];
  const sampler = new RangeSampler(read.rangeFor(foe, dead));
  const sizes = [null, 0.33, 0.67, 1];
  const sum = sizes.map(() => 0), sq = sizes.map(() => 0);
  const rng = seededRng(11);
  const N = Number(count);
  for (let k = 0; k < N; k++) {
    const theirs = ALL_COMBOS[sampler.sample(rng)];
    const used = new Set<number>([...dead, ...theirs]);
    const draw = () => { let c; do c = randomInt(rng, 52); while (used.has(c)); used.add(c); return c; };
    const runout = [...setup.runout]; runout[3] = draw(); runout[4] = draw();
    const holes = setup.holes.map((h, i) => (i === me ? h : i === foe ? [theirs[0], theirs[1]] : [draw(), draw()])) as typeof setup.holes;
    const got = sizes.map((f) => play(holes, runout, f, k + 1));
    got.forEach((x, i) => { sum[i] += x; sq[i] += (x - got[0]) ** 2; });
  }
  console.log(`L${lv}`, hole, board, "| gain over checking, bb:", sizes.slice(1).map((f, i) => { const d = (sum[i + 1] - sum[0]) / N, se = Math.sqrt((sq[i + 1] / N - d * d) / N); return `${f}: ${(d / 2).toFixed(2)}±${(se / 2).toFixed(2)}`; }).join("  "), `check is worth ${(sum[0] / N / 2).toFixed(1)}`);
}
