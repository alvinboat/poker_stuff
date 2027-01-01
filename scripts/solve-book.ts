/**
 * Solves a spread of flops once, so that strong opponents and the grading can look balanced flop play up during a hand.
 *   npx tsx scripts/solve-book.ts <part> <parts> [rounds]   solve a share of them (about a minute each)
 *   npx tsx scripts/solve-book.ts merge                     write src/solver/flops.json
 */
import { mkdirSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { parseCards } from "@/engine/cards";
import { ALL_COMBOS, weightsFrom } from "@/engine/ranges";
import { seededRng } from "@/engine/rng";
import { BOOK_GROUPS, bookGroup } from "@/solver/book";
import { Solution } from "@/solver/solve";
import { OPEN, VS_RAISE, VS_THREE_BET } from "@/strategy/charts";

/** Chosen to lie as close as possible to every other flop, by the distance in src/solver/book.ts. */
const FLOPS = `
4c3h3d 5c3c2d 5c3d3c 6c4c3d 6c4d3h 6c5c3c 6d6c4h 7c4c2d 7c4d4c 7c5c3d 7c5d3h 8c3h3d
8c5c3d 8c5d2h 8c6c5d 8c6d5h 8d8c5c 8d8c5h 9c4c2d 9c5d3h 9c6c3c 9c7c3d 9c7c5d 9c7d5h
Ac4c2d Ac4d2h Ac5h5d Ac6c3d Ac7c3c Ac7d3h Ac8c6d Ac9c3d Ac9d5h AcJc6d AcJd7h AcKc8d
AcKd7h AcQc3d AcQc7c AcQcJd AcQd3h AcQdTh AcTc8d AdAc9c AdAc9h Jc4d2h Jc4h4d Jc5c3d
Jc6d4h Jc7c4d Jc7h7d Jc9c5d Jc9c7d Jc9d5h Jc9d7h JdJc3c Kc3d3c Kc5d3h Kc6c3d Kc8d4h
Kc9c2d Kc9c6d Kc9d7h KcJc4d KcJc7c KcJc7d KcJd3h KcJd6h KcJd9h KcQc9d KdKc7c KdKc9h
Qc4c2d Qc5c3c Qc5d3h Qc7c5d Qc7d7c Qc8c4c Qc8c4d Qc8d4h QcJc9d QcTc3d QcTd3h QcTd9h
QdQc8h QdQc9c Tc4d4c Tc7c4d Tc7d3h Tc8c2d Tc8c7c Tc8c7d Tc8d3h Tc8d7h TdTc6h TdTc8c
`.trim().split(/\s+/);

/** Who raised and who called. The raiser acts last, except in "first" and "againFirst". */
const KINDS = {
  late: { raiser: OPEN.BTN, caller: VS_RAISE.BB.late.call, pot: 17, stack: 192 },
  early: { raiser: OPEN["UTG+1"], caller: VS_RAISE.BB.early.call, pot: 17, stack: 192 },
  first: { raiser: OPEN.CO, caller: VS_RAISE.seat.late.call, pot: 19, stack: 192 },
  again: { raiser: VS_RAISE.seat.late.raise, caller: VS_THREE_BET.late.call, pot: 51, stack: 176 },
  againFirst: { raiser: VS_RAISE.BB.late.raise, caller: VS_THREE_BET.late.call, pot: 51, stack: 175 },
};
type Kind = keyof typeof KINDS;
const dir = "node_modules/.cache/book";
mkdirSync(dir, { recursive: true });

if (process.argv[2] === "merge") {
  const rows = Object.keys(KINDS).flatMap((kind) => FLOPS.map((flop) => `${dir}/${kind}-${flop}.json`)).filter((f) => existsSync(f)).map((f) => JSON.parse(readFileSync(f, "utf8")));
  writeFileSync("src/solver/flops.json", `[\n${rows.map((r) => JSON.stringify(r)).join(",\n")}\n]\n`);
  console.log(`${rows.length} solved flops`);
} else {
  const [part, parts, rounds] = [Number(process.argv[2]), Number(process.argv[3]), Number(process.argv[4] ?? 100)];
  const jobs = (Object.keys(KINDS).reverse() as Kind[]).flatMap((kind) => FLOPS.map((flop) => [kind, flop] as const)).filter((_, i) => i % parts === part);
  for (const [kind, flop] of jobs) {
    const file = `${dir}/${kind}-${flop}.json`;
    if (existsSync(file)) continue;
    const started = performance.now();
    const { raiser, caller, pot, stack } = KINDS[kind];
    const board = parseCards(flop.replace(/(..)/g, "$1 ").trim());
    const first = kind === "first" || kind === "againFirst";
    const r = weightsFrom(raiser, board), c = weightsFrom(caller, board);
    const s = new Solution({
      board, pot, stack, ranges: first ? [r, c] : [c, r],
      menu: { bets: [[0.33, 0.75], [0.7], [0.75]], raises: [0.9], most: 2, lead: first ? undefined : false },
    }, seededRng(7), 13).run(rounds);
    /** For each kind of hand, how often it takes each option after the first, in percent. Null when no such hand gets there. */
    const byGroup = (...path: number[]) => {
      const sums = BOOK_GROUPS.map(() => [0, 0, 0]);
      for (const { id, weight, shares } of s.plan(path)) {
        const g = sums[BOOK_GROUPS.indexOf(bookGroup(ALL_COMBOS[id], board))];
        g[0] += weight;
        g[1] += weight * (shares[1] ?? 0);
        g[2] += weight * (shares[2] ?? 0);
      }
      return sums.map(([n, a, b]) => (n > 0.02 ? [Math.round((a / n) * 100), Math.round((b / n) * 100)] : null));
    };
    const at = first ? [] : [0];
    const row = {
      kind, flop, bet: byGroup(...at), small: byGroup(...at, 1), big: byGroup(...at, 2),
      // When the caller raises that bet.
      smallRaised: byGroup(...at, 1, 2), bigRaised: byGroup(...at, 2, 2),
      // When the raiser checks first, and the caller may bet.
      ...(first && { stab: byGroup(0), smallStab: byGroup(0, 1), bigStab: byGroup(0, 2) }),
    };
    writeFileSync(file, JSON.stringify(row));
    console.log(kind, flop, `off by ${(s.gain * 100).toFixed(1)}% of the pot, ${((performance.now() - started) / 1000).toFixed(0)}s`, process.argv[5] ? JSON.stringify(row) : "");
  }
}
