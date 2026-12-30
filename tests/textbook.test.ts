import { describe, expect, it } from "vitest";
import { parseCards, type Card } from "@/engine/cards";
import { act, startHand, type Action, type HandSetup } from "@/engine/table";
import { gradeDecision } from "@/grading/grade";
import { levelById, type LevelId } from "@/opponents/levels";
import { TableRead } from "@/strategy/read";
import { POSTFLOP, PREFLOP, type Spot } from "./textbook-spots";

const parse = (t: string): Action =>
  t === "f" ? { type: "fold" } : t === "k" ? { type: "check" } : t === "c" ? { type: "call" } : { type: "raise", to: Number(t.slice(1)) };

function grade(spot: Spot, levelId: LevelId, play: string) {
  const level = levelById(levelId);
  const board = parseCards(spot.board ?? "");
  const hole = parseCards(spot.hole) as [Card, Card];
  const used = new Set([...board, ...hole]);
  const free = Array.from({ length: 52 }, (_, c) => c).filter((c) => !used.has(c)).sort((a, b) => ((a * 37) % 52) - ((b * 37) % 52));
  const runout = [...board];
  while (runout.length < 5) runout.push(free.pop()!);
  const stacks = spot.stacks ?? Array(9).fill(200);
  const holes = stacks.map((): [Card, Card] => [free.pop()!, free.pop()!]);
  const setup: HandSetup = { stacks, button: 0, smallBlind: 1, bigBlind: 2, rake: level.rake, holes, runout };
  const line = spot.line.split(/\s+/).filter(Boolean).map(parse);
  const dry = startHand(setup);
  for (const a of line) act(dry, a);
  holes[dry.toAct] = hole;
  const s = startHand(setup);
  const read = new TableRead(stacks.map(() => level.typical));
  for (const a of line) {
    read.observe(s, a);
    act(s, a);
  }
  return gradeDecision(s, parse(play), read);
}

/** Every graded play in the set, with whether the grader agrees with the coach. */
function run(spots: Spot[], levels: number[]) {
  return spots.flatMap((spot) => (spot.levels ?? levels).flatMap((level) =>
    [...spot.ok.map((play) => ({ play, want: true })), ...spot.bad.map((play) => ({ play, want: false }))].map(({ play, want }) => {
      let d;
      try {
        d = grade(spot, level as LevelId, play);
      } catch (e) {
        throw new Error(`${spot.id}, ${play}: ${(e as Error).message}`);
      }
      const fine = d.verdict === "good" || d.verdict === "close";
      return { agrees: fine === want, label: `L${level} ${spot.id}: ${play} should be ${want ? "fine" : "a mistake"}, got ${d.verdict} (${d.loss}). ${d.why}` };
    })));
}

describe("the grader against a coach’s answers", () => {
  it("agrees on at least 9 in 10 plays after the flop", () => {
    const all = run(POSTFLOP, [1, 3, 5]);
    const wrong = all.filter((x) => !x.agrees);
    if (process.env.SHOW) console.log(`${wrong.length} of ${all.length}\n` + wrong.map((x) => x.label).join("\n"));
    expect(wrong.length / all.length, wrong.map((x) => x.label).join("\n")).toBeLessThan(0.1);
  });

  it("agrees on at least 9 in 10 plays before the flop", () => {
    const all = run(PREFLOP, [3]);
    const wrong = all.filter((x) => !x.agrees);
    if (process.env.SHOW) console.log(`${wrong.length} of ${all.length}\n` + wrong.map((x) => x.label).join("\n"));
    expect(wrong.length / all.length, wrong.map((x) => x.label).join("\n")).toBeLessThan(0.1);
  });
});
