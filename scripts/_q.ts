/** Temporary: does the grader agree with the new turn advice? <level> */
import { act, startHand, legalActions, type Action } from "@/engine/table";
import { seededRng } from "@/engine/rng";
import { parseCards, rankOf } from "@/engine/cards";
import { groupOf, drawOuts } from "@/strategy/board";
import { stageHand, parseLine } from "@/content/worked";
import { TableRead } from "@/strategy/read";
import { levelById, type LevelId } from "@/opponents/levels";
import { gradeDecision } from "@/grading/grade";
const level = Number(process.argv[2]) as LevelId;
const rng = seededRng(7);
const name = (c: number) => "23456789TJQKA"[c >> 2] + "cdhs"[c & 3];
const tally: Record<string, Record<string, number>> = {};
const count = (k: string, v: string) => { (tally[k] ??= {})[v] = (tally[k][v] ?? 0) + 1; };
for (let n = 0; n < 1500; n++) {
  const d = [...Array(52).keys()]; for (let i = 0; i < 6; i++) { const j = i + Math.floor(rng() * (52 - i)); [d[i], d[j]] = [d[j], d[i]]; }
  const hole = d.slice(0, 2) as [number, number], board = d.slice(2, 6);
  const g = groupOf(hole, board), outs = drawOuts(hole, board), over = hole.filter((c) => rankOf(c) > Math.max(...board.map(rankOf))).length;
  const overFlop = hole.filter((c) => rankOf(c) > Math.max(...board.slice(0, 3).map(rankOf))).length;
  const kind = g === "strong" || g === "very strong" || g === "top pair" ? "top pair+" : g === "middle pair" || g === "small pair" ? "smaller pair" : outs >= 8 ? "draw" : overFlop === 2 && over === 2 ? "overcards" : "";
  if (!kind) continue;
  const suited = (hole[0] & 3) === (hole[1] & 3);
  if (Math.min(...hole.map(rankOf)) < 5 && !suited && rankOf(hole[0]) !== rankOf(hole[1])) continue;
  for (const [spot, line, seat, bet] of [["they stopped", "f f f f f r8 c f f r6 c k", "BTN", 20], ["delayed", "f f f f f f r8 f c k k k", "BTN", 11]] as const) {
    const setup = stageHand({ you: seat, hole: hole.map(name).join(""), board: board.map(name).join("") });
    const s = startHand(setup); const read = new TableRead(setup.stacks.map(() => levelById(level).typical));
    for (const a of parseLine(line)) { read.observe(s, a); act(s, a); }
    const a: Action = kind === "smaller pair" ? { type: "check" } : { type: "raise", to: bet };
    if (!legalActions(s).canRaise) continue;
    const v = gradeDecision(s, a, read).verdict; count(`${spot}: ${kind}`, v);
    if (spot === "delayed" && kind === "overcards") count("delayed: overcards, if checked", gradeDecision(s, { type: "check" }, read).verdict);
  }
}
for (const k in tally) { const t = Object.values(tally[k]).reduce((a, b) => a + b); console.log(level, k.padEnd(34), t, Object.entries(tally[k]).sort((a, b) => b[1] - a[1]).map(([v, c]) => `${v} ${Math.round(c / t * 100)}%`).join(", ")); }
