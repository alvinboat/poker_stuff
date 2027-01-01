/**
 * Works out balanced play on a spread of typical flops and saves the figures the lessons quote.
 *   npx tsx scripts/solve-flops.ts <part> <parts> [rounds]   solve a share of the flops
 *   npx tsx scripts/solve-flops.ts merge                     write content/solved.json
 * The button (or cutoff) raises to $8, one player calls, and both have about $200. No rake.
 * "re-raised": the cutoff raises, the button makes it $24 and the cutoff calls.
 */
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { parseCards, type Card } from "@/engine/cards";
import { equityVsRanges } from "@/engine/equity";
import { ALL_COMBOS, weightsFrom } from "@/engine/ranges";
import { seededRng } from "@/engine/rng";
import { groupOf } from "@/practice/taught";
import { Solution } from "@/solver/solve";
import { drawOuts } from "@/strategy/board";
import { OPEN, VS_RAISE, VS_THREE_BET } from "@/strategy/charts";

/** The raiser has position on the big blind, unless marked "first": then a raiser in the cutoff faces a caller on the button. */
const FLOPS = [
  "Kh7d2c", "As9d4c", "AdKs5c", "Qs7d3c", "Jc8s3d", "10s6d2c", "8c8d3s", "KhKd5c",
  "Kh8h3c", "Jh8h3c", "9h8h3c", "8h7h6c", "7s6d5c", "9c8d6s", "QhJh10c", "Kh9h4h",
  "Kh7d2c first", "8h7h6c first", "Jh8h3c first", "As9d4c first",
  "Kh7d2c re-raised", "Jh8h3c re-raised", "9c8d6s re-raised",
];
const dir = "node_modules/.cache/solved";
mkdirSync(dir, { recursive: true });

if (process.argv[2] === "merge") {
  const all = Object.fromEntries(readdirSync(dir).map((f) => JSON.parse(readFileSync(`${dir}/${f}`, "utf8"))));
  writeFileSync("content/solved.json", JSON.stringify(Object.fromEntries(FLOPS.filter((f) => all[f]).map((f) => [f, all[f]])), null, 1) + "\n");
  for (const f of FLOPS) if (all[f]) console.log(f.padEnd(14), JSON.stringify(all[f]));
} else {
  const [part, parts, rounds] = [Number(process.argv[2]), Number(process.argv[3]), Number(process.argv[4] ?? 160)];
  for (const name of FLOPS.filter((_, i) => i % parts === part)) {
    const started = performance.now();
    const [text, kind] = name.split(" ");
    const first = kind === "first", again = kind === "re-raised";
    const board = parseCards(text.replace(/10/g, "T").replace(/(..)/g, "$1 ").trim());
    const raiser = weightsFrom(again ? VS_RAISE.seat.late.raise : first ? OPEN.CO : OPEN.BTN, board);
    const caller = weightsFrom(again ? VS_THREE_BET.late.call : (first ? VS_RAISE.seat : VS_RAISE.BB).late.call, board);
    const s = new Solution({
      board, pot: again ? 51 : first ? 19 : 17, stack: again ? 176 : 192, ranges: first ? [raiser, caller] : [caller, raiser],
      menu: { bets: [[0.33, 0.75], [0.7], [0.75]], raises: [0.9], most: 2, lead: first ? undefined : false },
    }, seededRng(7), 13).run(rounds);
    const at = first ? [] : [0];
    const round = (x: number) => Math.round(x * 100) / 100;
    const groups: Record<string, [number, number, number]> = {};
    let equity = 0;
    const rng = seededRng(3);
    const mine = s.choices(at);
    for (const [id, choices] of mine) {
      const hole = ALL_COMBOS[id];
      equity += equityVsRanges([...hole], board, [caller], 120, rng) / mine.size;
      const g = groupOf(hole, board);
      const key = g === "nothing" && drawOuts(hole, board) >= 8 ? "draw" : g;
      const x = (groups[key] ??= [0, 0, 0]);
      x[0]++;
      x[1] += choices[1].share;
      x[2] += choices[2].share;
    }
    const [check, small, big] = s.shares(at).map((x) => round(x.share));
    const answer = (i: number) => s.shares([...at, i]).map((x) => round(x.share));
    // When both check the flop: how often the caller then bets, averaged over the turn cards that were dealt.
    const turns = first ? [] : (s.at([0, 0]).node as unknown as { cards: Card[] }).cards.map((card) => 1 - s.shares([0, 0, { card }])[0].share);
    const row = {
      ...(turns.length && { turn: round(turns.reduce((a, x) => a + x, 0) / turns.length) }),
      equity: round(equity), check, small, big, vsSmall: answer(1), vsBig: answer(2),
      groups: Object.fromEntries(Object.entries(groups).map(([k, [n, a, b]]) => [k, [round(n / mine.size), round(a / n), round(b / n)]])), gain: Math.round(s.gain * 1000) / 1000,
    };
    writeFileSync(`${dir}/${name.replace(" ", "-")}.json`, JSON.stringify([name, row]));
    console.log(name, JSON.stringify(row), `${((performance.now() - started) / 1000).toFixed(0)}s`);
  }
}
