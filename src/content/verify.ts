/** Checks lesson answers against the engine, the charts and the grader. Used by the tests and by scripts/check-lessons.ts. */
import { parseCards, type Card } from "@/engine/cards";
import { equityOf, requiredEquity } from "@/engine/equity";
import { Category, categoryOf, describeScore, evaluate } from "@/engine/evaluate";
import { ALL_COMBOS, handClass } from "@/engine/ranges";
import { act, startHand, type Action, type HandSetup, type Position } from "@/engine/table";
import type { Question } from "@/drills/question";
import { makeSpot } from "@/drills/generate";
import { gradeDecision } from "@/grading/grade";
import { levelById, type LevelId } from "@/opponents/levels";
import { drawOuts } from "@/strategy/board";
import { soundPlay } from "@/strategy/preflop";
import { TableRead } from "@/strategy/read";
import type { LessonText } from "./lessons";
import { parseLine, stageHand } from "./worked";

const cards = (text: string) => parseCards(text.replaceAll("10", "T"));

function gradeAt(setup: HandSetup, before: readonly Action[], action: Action, level: LevelId) {
  const typical = levelById(level).typical;
  const s = startHand(setup);
  const read = new TableRead(setup.stacks.map(() => typical));
  for (const a of before) {
    read.observe(s, a);
    act(s, a);
  }
  return gradeDecision(s, action, read);
}

/** Turns an answer such as "Raise to $24" into a move. */
function moveFrom(answer: string): Action | null {
  // "Medium: check" and "You have the nuts. Bet $95" end with the move.
  const text = answer.split(/[:.] /).at(-1)!.replace(/^./, (c) => c.toUpperCase());
  const amount = /\$(\d+)/.exec(text);
  if (/^Fold/.test(text)) return { type: "fold" };
  if (/^Check/.test(text)) return { type: "check" };
  if (/^Call/.test(text)) return { type: "call" };
  if (/^(Bet|Raise|All in)/.test(text) && amount) return { type: "raise", to: Number(amount[1]) };
  return null;
}

/** Runs a question's `verify` line. Returns a problem, or null when the answer holds up. */
export function verifyQuestion(q: Question): string | null {
  const said = q.choices[q.answer];
  const [kind, ...args] = (q.verify ?? "").split(/\s+/).filter(Boolean);
  const wrong = (got: string) => `"${q.text}" says "${said}", but ${got}`;
  switch (kind) {
    case undefined: return null;
    case "winner": {
      const [a, b] = q.hands!.map((h) => evaluate([...h.cards, ...q.board!]));
      const winner = a > b ? 0 : a < b ? 1 : 2;
      const answer = said === q.hands![0].label ? 0 : said === q.hands![1].label ? 1 : 2;
      return winner === answer ? null : wrong(`the winner is ${["the first hand", "the second hand", "nobody (a split)"][winner]}`);
    }
    case "outs": {
      const outs = drawOuts(q.hole!, q.board!);
      return Number(said) === outs ? null : wrong(`there are ${outs}`);
    }
    case "nuts": {
      const names: [Category, RegExp][] = [
        [Category.Quads, /^Four/], [Category.FullHouse, /full house/i], [Category.Flush, /flush/i], [Category.Straight, /straight/i], [Category.Trips, /^Three/],
      ];
      const best = Math.max(...ALL_COMBOS.filter((c) => !c.some((x) => q.board!.includes(x))).map((c) => evaluate([...c, ...q.board!])));
      const right = names.find(([c]) => c === categoryOf(best))?.[1];
      return right?.test(said) ? null : wrong(`the best possible hand is ${describeScore(best)}`);
    }
    // price <pot before the bet> <bet> <their cards>
    case "price": {
      const [pot, bet] = args.slice(0, 2).map(Number);
      const equity = equityOf([q.hole!, cards(args[2])], q.board!)[0];
      const need = requiredEquity(pot + bet, bet);
      return (equity > need) === said.startsWith("Call") ? null : wrong(`equity is ${equity.toFixed(2)} and the price needs ${need.toFixed(2)}`);
    }
    // chart open|limped|raised <seat> [raiser] [cards]
    case "chart": {
      const [type, seat] = args as ["open" | "raised" | "limped", Position];
      const raiser = type === "raised" ? (args[2] as Position) : null;
      const own = args[type === "raised" ? 3 : 2];
      const hole = own ? (cards(own) as [Card, Card]) : (q.hole as [Card, Card]);
      const play = soundPlay(handClass(...hole), makeSpot(type, seat, raiser, 2));
      const expected = play === "call" && type !== "raised" && seat === "BB" ? "check" : play;
      return said.split(" ")[0].toLowerCase() === expected ? null : wrong(`the chart says ${expected}`);
    }
    // play <level> <seat> <line of actions>: grade the answer in that spot
    case "play": {
      const [level, seat, ...line] = args;
      const move = moveFrom(said);
      if (!move) return wrong("that isn't a move that can be graded");
      const setup = stageHand({ you: seat as Position, hole: q.hole!.map(code).join(""), board: (q.board ?? []).map(code).join("") });
      try {
        const d = gradeAt(setup, parseLine(line.join(" ")), move, Number(level) as LevelId);
        return d.verdict === "good" || d.verdict === "close" ? null : wrong(`the grader calls it a ${d.verdict}: ${d.why}`);
      } catch (e) {
        return wrong(`it can't be played: ${(e as Error).message}`);
      }
    }
    default: return wrong(`"${kind}" isn't a known check`);
  }
}
const code = (c: Card) => "23456789TJQKA"[c >> 2] + "cdhs"[c & 3];

export function verifyLesson(l: LessonText): string[] {
  const problems: string[] = [];
  const text = JSON.stringify(l);
  if (/\{\{|NaN|undefined/.test(text)) problems.push("has an unfilled figure");
  const questions = [...l.check, ...l.blocks.flatMap((b) => (b.type === "hand" ? [b.question] : []))];
  for (const q of questions) {
    const all = [...(q.hole ?? []), ...(q.board ?? []), ...(q.hands ?? []).flatMap((h) => h.cards)];
    if (new Set(all).size !== all.length) problems.push(`"${q.text}" repeats a card`);
    if (new Set(q.choices).size !== q.choices.length) problems.push(`"${q.text}" repeats a choice`);
    const p = verifyQuestion(q);
    if (p) problems.push(p);
  }
  if (new Set(l.check.map((q) => q.text)).size !== l.check.length) problems.push("asks the same check question twice");
  for (const b of l.blocks) {
    if (b.type !== "worked") continue;
    const { worked } = b;
    worked.steps.forEach((s, i) => {
      // "The pot is $57" has to match the table on screen.
      for (const m of s.text.matchAll(/[Tt]he pot is \$(\d+)/g)) {
        if (Number(m[1]) !== s.view.pot) problems.push(`"${worked.title}" step ${i + 1} says the pot is $${m[1]}, but it's $${s.view.pot}`);
      }
    });
    const won = worked.steps[worked.steps.length - 1];
    for (const m of won.text.matchAll(/[Yy]ou win \$(\d+)/g)) {
      const mine = won.view.seats[0].won;
      if (won.view.done && Number(m[1]) !== mine) problems.push(`"${worked.title}" says you win $${m[1]}, but you win $${mine}`);
    }
    for (const d of worked.decisions) {
      const g = gradeAt(d.setup, d.before, d.action, worked.level);
      const bad = g.verdict === "mistake" || g.verdict === "big mistake";
      if (bad !== d.mistake) problems.push(`"${worked.title}": ${JSON.stringify(d.action)} is graded ${g.verdict} (best ${JSON.stringify(g.best)}). ${g.why}`);
    }
  }
  return problems;
}
