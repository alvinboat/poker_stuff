import { readFileSync } from "node:fs";
import path from "node:path";
import { load } from "js-yaml";
import { marked } from "marked";
import { parseCards } from "@/engine/cards";
import { seededRng, shuffle } from "@/engine/rng";
import type { Question } from "@/drills/question";
import { fillFigures } from "./figures";
import { buildWorked, type RawWorked, type Worked } from "./worked";

const DIR = path.join(process.cwd(), "content");

export type Diagram =
  | { kind: "seats" }
  | { kind: "rankings" }
  | { kind: "types" }
  | { kind: "range"; seat: string }
  | { kind: "boards"; items: { label: string; board: string }[] };

export type Block =
  | { type: "text"; html: string }
  | { type: "hand"; question: Question }
  | { type: "diagram"; diagram: Diagram }
  | { type: "worked"; worked: Worked }
  /** Extra detail, folded away. Nothing in the practice or the quick check depends on it. */
  | { type: "more"; title: string; html: string };

export interface LessonText {
  slug: string;
  intro: string;
  blocks: Block[];
  /** The few lines worth keeping. */
  remember: string[];
  /** Questions for the quick check, which draws a different set each time. */
  check: Question[];
}

interface RawQuestion {
  ask: string;
  hole?: string;
  board?: string;
  hands?: Record<string, string>;
  facts?: Record<string, string>;
  choices: string[];
  answer: string;
  why: string;
  verify?: string;
}

/** Lets authors write tens as either 10h or Th. */
const cards = (text: string) => parseCards(text.replaceAll("10", "T"));

function toQuestion(raw: RawQuestion, where: string): Question {
  const choices = raw.choices.map((c) => fillFigures(String(c)));
  // Authors tend to write the right answer first, so mix the order (the same way every time).
  // Amounts and table actions keep their natural order.
  if (!choices.some((c) => /^([$+−~\d]|About|Fold|Call|Check$|Bet|Raise|Split|You$)/.test(c)) || choices.every((c) => /^(Fold|Call|Check|Bet|Raise|All in)\b.{12,}/.test(c))) {
    shuffle(seededRng([...raw.ask].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)), choices);
  } else if (choices.every((c) => /^[$+−]?\$?\d/.test(c))) {
    const value = (c: string) => Number(c.replace("−", "-").replace(/[^\d.-]/g, ""));
    choices.sort((a, b) => value(a) - value(b));
  } else if (choices.every((c) => /^(Fold|Call|Check|Bet|Raise|All in)/.test(c))) {
    const rank = (c: string) => ["Fold", "Check", "Call", "Bet", "Raise", "All in"].findIndex((w) => c.startsWith(w));
    choices.sort((a, b) => rank(a) - rank(b));
  }
  const answer = choices.indexOf(fillFigures(String(raw.answer)));
  if (answer < 0) throw new Error(`${where}: the answer "${raw.answer}" isn't one of the choices`);
  // An unquoted comma in the file splits a choice or fact in two.
  if (choices.some((c) => /^[a-z]/.test(c)) || Object.values(raw.facts ?? {}).some((v) => v === null)) {
    throw new Error(`${where}: "${raw.ask}" has a choice or fact that needs quotes`);
  }
  if (/\d%/.test(String(raw.answer)) && !String(raw.answer).includes("{{")) {
    throw new Error(`${where}: the answer "${raw.answer}" should be worked out with a {{figure}}`);
  }
  if (!raw.why) throw new Error(`${where}: "${raw.ask}" has no explanation`);
  return {
    text: fillFigures(raw.ask),
    ...(raw.hole && { hole: cards(raw.hole) }),
    ...(raw.board && { board: cards(raw.board) }),
    ...(raw.hands && { hands: Object.entries(raw.hands).map(([label, h]) => ({ label, cards: cards(h) })) }),
    ...(raw.facts && { facts: Object.entries(raw.facts).map(([k, v]): [string, string] => [k, String(v)]) }),
    choices, answer, explain: fillFigures(raw.why),
    ...(raw.verify && { verify: raw.verify }),
  };
}

export function readLesson(slug: string): LessonText {
  const source = readFileSync(path.join(DIR, "lessons", `${slug}.md`), "utf8");
  const [, front, body] = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(source) ?? [];
  if (!body) throw new Error(`${slug}: missing the heading block`);
  const { intro } = load(front) as { intro: string };
  const blocks: Block[] = [];
  let check: Question[] = [];
  let remember: string[] = [];
  // Odd pieces are the fenced blocks.
  const pieces = body.split(/^```(hand|diagram|worked|more|remember|check)\n([\s\S]*?)^```$/m);
  for (let i = 0; i < pieces.length; i += 3) {
    if (pieces[i].trim()) blocks.push({ type: "text", html: marked.parse(fillFigures(pieces[i]), { async: false }) });
    const kind = pieces[i + 1];
    if (!kind) continue;
    const data = load(pieces[i + 2]);
    if (kind === "hand") blocks.push({ type: "hand", question: toQuestion(data as RawQuestion, slug) });
    else if (kind === "diagram") blocks.push({ type: "diagram", diagram: data as Diagram });
    else if (kind === "worked") blocks.push({ type: "worked", worked: buildWorked(data as RawWorked, slug) });
    else if (kind === "more") {
      const { title, text } = data as { title: string; text: string };
      blocks.push({ type: "more", title, html: marked.parse(fillFigures(text), { async: false }) });
    } else if (kind === "remember") remember = (data as string[]).map((t) => marked.parseInline(fillFigures(t), { async: false }));
    else check = (data as RawQuestion[]).map((q) => ({ ...toQuestion(q, slug), id: `${slug}:${q.ask}` }));
  }
  return { slug, intro, blocks, remember, check };
}

export interface Term {
  id: string;
  term: string;
  also: string[];
  /** An everyday word, marked only where a lesson asks for it. */
  quiet: boolean;
  topic: string;
  def: string;
  say: string;
  chapter: string;
}

export const termId = (term: string) => term.toLowerCase().replace(/[^a-z0-9]+/g, "-");

export function readGlossary(): Term[] {
  const raw = load(readFileSync(path.join(DIR, "glossary.yaml"), "utf8")) as Record<string, { term: string; also?: string[]; quiet?: boolean; def: string; say: string; in: string }[]>;
  return Object.entries(raw)
    .flatMap(([topic, terms]) => terms.map((t) => ({ id: termId(t.term), term: t.term, also: t.also ?? [], quiet: t.quiet ?? false, topic, def: t.def, say: t.say, chapter: t.in })))
    .sort((a, b) => a.term.localeCompare(b.term));
}
