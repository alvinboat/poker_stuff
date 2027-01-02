/**
 * Turns a worked hand written in a lesson into steps for the screen. The hand is
 * really played through the engine, so the pot, stacks and legal bets are right.
 *
 * Actions are written in turn as short codes: f fold, k check, c call, r24 bet
 * or raise to $24. Before the flop the order is UTG, UTG+1, UTG+2, LJ, HJ, CO,
 * BTN, SB, BB. After it, the first player left of the button starts.
 */
import { parseCards, type Card } from "@/engine/cards";
import { act, positionOf, startHand, STREET_NAMES, type Action, type HandSetup, type HandState, type Position } from "@/engine/table";
import { viewOf, type TableView } from "@/game/protocol";
import { HERO } from "@/game/session";
import type { LevelId } from "@/opponents/levels";
import { arrange } from "./choices";
import { curly } from "./curly";
import { fillFigures } from "./figures";

export interface RawWorked {
  title: string;
  you: Position;
  hole: string;
  board: string;
  /** Known cards of others, by seat, for the showdown. */
  shows?: Partial<Record<Position, string>>;
  /** Who sits where, when it's someone the course has met. */
  names?: Partial<Record<Position, string>>;
  /** Stacks that aren't $200, by seat. */
  stacks?: Partial<Record<Position, number>>;
  level?: LevelId;
  steps: RawStep[];
}
type RawStep =
  | { play: string; say: string }
  | { you: string; ask: string; choices: string[]; answer: string; why: string; mistake?: boolean };

export interface WorkedStep {
  view: TableView;
  street: string;
  /** What just happened. */
  text: string;
  /** A decision to make before moving on. */
  ask: { question: string; choices: string[]; answer: number; why: string } | null;
}

export interface Worked {
  title: string;
  steps: WorkedStep[];
  /** For the tests: the position before each of your decisions, and what the lesson does there. */
  decisions: { setup: HandSetup; before: Action[]; action: Action; mistake: boolean }[];
  level: LevelId;
}

const NAMES = ["You", "Ruth", "Gus", "Bao", "Nell", "Sully", "Inez", "Doc", "Teddy"];

export function parseAction(code: string): Action {
  if (code === "f") return { type: "fold" };
  if (code === "k") return { type: "check" };
  if (code === "c") return { type: "call" };
  const m = /^r(\d+)$/.exec(code);
  if (!m) throw new Error(`Unknown action "${code}"`);
  return { type: "raise", to: Number(m[1]) };
}
export const parseLine = (line: string | undefined) => (line ?? "").trim().split(/\s+/).filter(Boolean).map(parseAction);
const cards = (text: string) => parseCards(text.replaceAll("10", "T"));

/** Nine players with the learner in the given seat and the named cards in the named places. */
export function stageHand(x: Pick<RawWorked, "you" | "hole" | "board" | "shows" | "stacks">, rake: HandSetup["rake"] = null): HandSetup {
  const n = NAMES.length;
  const button = Array.from({ length: n }, (_, b) => b).find((b) => positionOf(HERO, b, n) === x.you);
  if (button === undefined) throw new Error(`Unknown seat "${x.you}"`);
  const at = (i: number) => positionOf(i, button, n);
  const known = new Map<number, Card[]>([[HERO, cards(x.hole)]]);
  for (const [p, text] of Object.entries(x.shows ?? {})) {
    const seat = NAMES.findIndex((_, i) => at(i) === p);
    if (seat < 0) throw new Error(`Unknown seat "${p}"`);
    known.set(seat, cards(text!));
  }
  const runout = cards(x.board);
  const used = new Set([...runout, ...[...known.values()].flat()]);
  if (used.size !== runout.length + known.size * 2) throw new Error("The same card appears twice");
  // The rest get cards nobody will see. Low ones first, so a slip never shows a surprising winner.
  const free = Array.from({ length: 52 }, (_, c) => c).filter((c) => !used.has(c));
  while (runout.length < 5) runout.push(free.pop()!);
  const holes = NAMES.map((_, i) => (known.get(i) ?? [free.shift()!, free.shift()!]) as [Card, Card]);
  return { stacks: NAMES.map((_, i) => x.stacks?.[at(i)] ?? 200), button, smallBlind: 1, bigBlind: 2, rake, holes, runout };
}

export function buildWorked(raw: RawWorked, where: string): Worked {
  const fail = (why: string) => new Error(`${where}, worked hand "${raw.title}": ${why}`);
  const setup = stageHand(raw);
  const s: HandState = startHand(setup);
  const done: Action[] = [];
  const steps: WorkedStep[] = [];
  const decisions: Worked["decisions"] = [];
  const names = NAMES.map((name, i) => raw.names?.[positionOf(i, setup.button, NAMES.length)] ?? name);
  const show = () => viewOf(s, names, HERO, "showdown");
  const street = () => (s.done ? "Result" : STREET_NAMES[s.street]);
  const move = (code: string) => {
    const action = parseAction(code);
    try {
      act(s, action);
    } catch (e) {
      throw fail(`"${code}" can’t be played: ${(e as Error).message}`);
    }
    done.push(action);
  };
  for (const step of raw.steps) {
    if ("play" in step) {
      for (const code of step.play.trim().split(/\s+/).filter(Boolean)) {
        if (s.toAct === HERO) throw fail(`"${step.play}" plays your turn for you`);
        move(code);
      }
      steps.push({ view: show(), street: street(), text: curly(fillFigures(step.say)), ask: null });
      continue;
    }
    if (s.toAct !== HERO) throw fail(`it isn’t your turn at "${step.ask}"`);
    const choices = arrange(step.choices.map((c) => fillFigures(String(c))), step.ask);
    const answer = choices.indexOf(fillFigures(String(step.answer)));
    if (answer < 0) throw fail(`the answer "${step.answer}" isn’t one of the choices`);
    decisions.push({ setup, before: [...done], action: parseAction(step.you), mistake: step.mistake ?? false });
    steps.push({ view: show(), street: street(), text: "", ask: { question: curly(fillFigures(step.ask)), choices: choices.map(curly), answer, why: curly(fillFigures(step.why)) } });
    move(step.you);
  }
  return { title: curly(raw.title), steps, decisions, level: raw.level ?? 3 };
}
