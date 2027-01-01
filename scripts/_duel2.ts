/** Temporary: how often a level bets solved flops when checked to (or first to act), against balanced play. <level> <n> */
import { readFileSync } from "node:fs";
import { parseCards } from "@/engine/cards";
import { RangeSampler } from "@/engine/equity";
import { ALL_COMBOS, weightsFrom } from "@/engine/ranges";
import { randomInt, seededRng } from "@/engine/rng";
import { act, startHand, type Position } from "@/engine/table";
import { parseLine, stageHand } from "@/content/worked";
import { decide } from "@/opponents/decide";
import { levelById, type LevelId } from "@/opponents/levels";
import { groupOf } from "@/strategy/board";
import { OPEN } from "@/strategy/charts";
import { TableRead } from "@/strategy/read";
const level = levelById(Number(process.argv[2]) as LevelId), N = Number(process.argv[3]);
const solved = JSON.parse(readFileSync("content/solved.json", "utf8"));
for (const name of Object.keys(solved)) {
  const [text, kind] = name.split(" ");
  if (kind === "re-raised") continue;
  const board = parseCards(text.replace(/10/g, "T").replace(/(..)/g, "$1 ").trim());
  const str = text.replace(/10/g, "T").replace(/(..)/g, "$1 ").trim();
  const line = kind ? "f f f f f r8 c f f" : "f f f f f f r8 f c k";
  const sampler = new RangeSampler(weightsFrom(kind ? OPEN.CO : OPEN.BTN, board));
  const rng = seededRng(5);
  const g: Record<string, [number, number]> = {};
  let bets = 0;
  for (let k = 0; k < N; k++) {
    const hole = ALL_COMBOS[sampler.sample(rng)] as [number, number];
    const setup = stageHand({ you: (kind ? "CO" : "BTN") as Position, hole: ["2c 2d", "2h 2s", "4c 4d"].find((h) => h.split(" ").every((c) => !str.includes(c)))!, board: str });
    const s = startHand({ ...setup, holes: setup.holes.map((h, i) => (i === 0 ? hole : h)) as typeof setup.holes });
    const read = new TableRead(setup.stacks.map(() => level.typical));
    for (const a of parseLine(line)) { read.observe(s, a); act(s, a); }
    const a = decide(s, level.typical, read, seededRng(k + 9), 120);
    const key = groupOf(hole, board);
    (g[key] ??= [0, 0])[0]++;
    if (a.type === "raise") { bets++; g[key][1]++; }
  }
  void randomInt;
  console.log(name.padEnd(14), `bets ${Math.round(bets / N * 100)}% (balanced ${Math.round((1 - solved[name].check) * 100)}%)  `, ["very strong", "strong", "top pair", "middle pair", "small pair", "nothing"].filter((x) => g[x] && solved[name].groups[x]).map((x) => `${x} ${Math.round(g[x][1] / g[x][0] * 100)} (${Math.round((solved[name].groups[x][1] + solved[name].groups[x][2]) * 100)})`).join(", "));
}
