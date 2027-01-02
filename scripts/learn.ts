/**
 * The course as plain text, for trying it out from start to finish without a
 * browser. Uses the same lessons, questions, practice tables, opponents and
 * grading as the app. Each learner's place is kept in a small file.
 *
 *   npx tsx scripts/learn.ts <name> day <1-30>              read a lesson
 *   npx tsx scripts/learn.ts <name> warmup <day>            five questions on earlier days
 *   npx tsx scripts/learn.ts <name> practice <day> [hands]  the day's practice table
 *   npx tsx scripts/learn.ts <name> check <day>             the day's quick check
 *   npx tsx scripts/learn.ts <name> play <level> [tables] [hands at each]
 *   npx tsx scripts/learn.ts <name> exam <A|B|C>            36 mixed decisions, no help
 *   npx tsx scripts/learn.ts <name> answer ...              answer whatever is waiting
 *   npx tsx scripts/learn.ts <name> word <term>             look something up
 *   npx tsx scripts/learn.ts <name> report
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { readGlossary, readLesson } from "@/content/lessons";
import { CHAPTERS } from "@/content/titles";
import { makeQuestion } from "@/drills/generate";
import { warmUp } from "@/drills/mix";
import type { Question } from "@/drills/question";
import { cardLabel, cardsLabel } from "@/engine/cards";
import { seededRng } from "@/engine/rng";
import { boardOf, legalActions, positionOf, potOf, STREET_NAMES, type Action, type HandState, type Position } from "@/engine/table";
import { HERO, Session } from "@/game/session";
import type { TableView } from "@/game/protocol";
import { actionWords } from "@/grading/explain";
import { gradeHand } from "@/grading/grade";
import { withRules } from "@/practice/taught";
import { LOSS_CAP, ratingForLoss } from "@/grading/rating";
import { levelById, type LevelId } from "@/opponents/levels";
import { RECIPES } from "@/practice/recipes";
import { PracticeRun } from "@/practice/run";
import { emptyProgress } from "@/storage/progress";
import { OPEN_TEXT } from "@/strategy/charts";
import { chartFor } from "@/strategy/preflop";
import type { DrillId } from "@/content/titles";

interface Pending {
  kind: "day" | "warmup" | "check" | "practice" | "exam" | "play";
  slug: string;
  seed: number;
  count: number;
  level?: LevelId;
  hands?: number;
  /** What the learner has done at each table so far. */
  acts?: Action[][];
}
interface Learner {
  pending: Pending | null;
  missed: string[];
  runs: number;
  log: { what: string; score: string; share: number }[];
  loss: { level: LevelId; loss: number }[];
}

// Hands are dealt again when they're marked, and the search for one stops after a while. Counting tries
// instead of time makes sure it's the same hand, however busy the computer is.
let tries = 0;
performance.now = () => 5 * tries++;

const DIR = process.env.LEARN_DIR ?? path.join(tmpdir(), "fifth-street-learners");
const [name, command = "report", ...args] = process.argv.slice(2);
if (!name) throw new Error("Give the learner a name");
const FILE = path.join(DIR, `${name}.json`);
const me: Learner = existsSync(FILE) ? JSON.parse(readFileSync(FILE, "utf8")) : { pending: null, missed: [], runs: 0, log: [], loss: [] };
const say = (...x: string[]) => console.log(x.join("\n"));
const slugOf = (day: string | number) => {
  const c = CHAPTERS[Number(day) - 1];
  if (!c) throw new Error("Days go from 1 to 30");
  return c.slug;
};
const plain = (html: string) => html
  .replace(/\[\[([^\]]+)\]\]/g, "$1").replace(/\s*\n\s*(?=<\/?(td|th|tr)\b)/g, "")
  .replace(/<\/(td|th)>/g, " | ").replace(/<li>/g, "- ").replace(/<h2[^>]*>/g, "\n## ").replace(/<\/(p|h2|h3|li|tr|blockquote)>/g, "\n").replace(/<[^>]+>/g, "")
  .replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").replace(/\n{2,}/g, "\n").trim();

// ---------------------------------------------------------------- showing things

function questionText(q: Question, n: number): string {
  const cards = [
    q.hole && `your cards ${cardsLabel(q.hole)}`, q.board?.length && `board ${cardsLabel(q.board)}`,
    ...(q.hands ?? []).map((h) => `${h.label}: ${cardsLabel(h.cards)}`), ...(q.facts ?? []).map((f) => f.join(": ")),
  ].filter(Boolean).join("; ");
  return [`[${n}] ${q.text}${cards ? ` (${cards})` : ""}`, ...(q.lines ?? []).map((l) => `    ${l}`), `    ${q.choices.map((c, i) => `${i + 1}) ${c}`).join("   ")}`].join("\n");
}

/** The betting so far on one line per street, with folds left out. */
function story(s: HandState, names: readonly string[]): string {
  const n = s.players.length;
  const who = (i: number) => (i === HERO ? "you" : `${names[i]} (${positionOf(i, s.setup.button, n)})`);
  const streets: string[][] = [["Preflop:"]];
  let folds = 0;
  for (const e of s.events) {
    const line = streets[streets.length - 1];
    if (e.type === "street") streets.push([`${STREET_NAMES[e.street]} ${cardsLabel(e.cards)}:`]);
    if (e.type !== "action") continue;
    if (e.action === "fold") folds++;
    else line.push(`${who(e.seat)} ${e.action}${e.action === "check" ? "" : ` $${e.action === "call" ? e.amount : e.to}`}${e.allIn ? " all in" : ""},`);
    if (e.action === "fold" && e.seat === HERO) line.push("you fold,");
  }
  return `${streets.map((x) => (x.length > 1 ? x.join(" ").replace(/,$/, ".") : `${x[0]} no bets yet.`)).join(" ")} ${folds} folded.`;
}

function handText(s: HandState, names: readonly string[], label: string, notes: string[] = []): string {
  const l = legalActions(s);
  const n = s.players.length;
  const live = s.players.flatMap((p, i) => (p.folded || i === HERO ? [] : [`${names[i]} (${positionOf(i, s.setup.button, n)}) $${p.stack}`]));
  const can = [l.canCheck ? "check" : `fold, call $${l.callAmount}`, l.canRaise ? `${s.currentBet ? "raise" : "bet"} from $${l.minTo} to $${l.maxTo}` : ""].filter(Boolean).join(", ");
  return [
    `${label} You’re ${positionOf(HERO, s.setup.button, n)} with ${s.setup.holes[HERO].map(cardLabel).join(" ")}, $${s.players[HERO].stack} behind. ${s.street ? `Board ${cardsLabel(boardOf(s))}. ` : ""}Pot $${potOf(s)}. You can: ${can}.`,
    `    ${story(s, names)} Still in: ${live.join(", ")}.${notes.length ? ` Known: ${notes.join(", ")}.` : ""}`,
  ].join("\n");
}

/** A table that comes with a question instead of a decision. */
function viewText(v: TableView): string {
  const seats = v.seats.map((s, i) => [
    s.name, v.hideSeats ? "" : `(${s.position})`, `$${s.stack}`, s.bet ? `has $${s.bet} in front` : "", s.folded ? "folded" : "", s.cards ? cardsLabel(s.cards) : "",
  ].filter(Boolean).join(" "));
  return `    Seats clockwise: ${seats.join("; ")}. Button: ${v.seats[v.button].name}. Board: ${cardsLabel(v.board) || "none yet"}. Chips already in the middle: $${v.pot - v.seats.reduce((a, s) => a + s.bet, 0)}.`;
}

function parseAction(text: string, s: HandState): Action {
  const l = legalActions(s);
  const t = text.toLowerCase();
  const m = /^[rb]?\$?(\d+)$/.exec(t);
  if (m) return l.canRaise ? { type: "raise", to: Math.max(l.minTo, Math.min(l.maxTo, Number(m[1]))) } : { type: l.canCheck ? "check" : "call" };
  if (t.startsWith("f")) return { type: l.canCheck ? "check" : "fold" };
  if (t === "k" || t === "c" || t === "check" || t === "call") return { type: l.canCheck ? "check" : "call" };
  throw new Error(`I don’t understand "${text}". Use f to fold, c to call or check, r24 to bet or raise to $24, or a choice number.`);
}

// ---------------------------------------------------------------- rebuilding what is waiting

function questionsFor(p: Pending): Question[] {
  const rng = seededRng(p.seed);
  if (p.kind === "day") return readLesson(p.slug).blocks.flatMap((b) => (b.type === "hand" ? [b.question] : []));
  if (p.kind === "warmup") return warmUp({ ...emptyProgress(), missed: me.missed }, p.slug, 0, rng, CHAPTERS.flatMap((c) => readLesson(c.slug).check));
  const chapter = CHAPTERS.find((c) => c.slug === p.slug)!;
  const own = [...readLesson(p.slug).check];
  for (let i = own.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [own[i], own[j]] = [own[j], own[i]];
  }
  const fresh = chapter.drills.length ? [0, 1].map((i) => makeQuestion(chapter.drills[i % chapter.drills.length] as DrillId, rng)) : [];
  return [...own.slice(0, 10 - fresh.length), ...fresh];
}

const SPOT_DAYS = Object.entries(RECIPES).filter(([, r]) => r.kind === "spots").map(([slug]) => slug);
/** Each hand gets a table of its own, so an answer can't change the next hand. */
const runFor = (p: Pending, i: number) => new PracticeRun(p.kind === "exam" ? SPOT_DAYS[i % SPOT_DAYS.length] : p.slug, p.seed + i * 101, p.kind === "exam" ? Math.floor(i / SPOT_DAYS.length) : i);

function openTable(p: Pending, t: number): { g: Session; done: number; ended: { text: string; loss: number; good: number; total: number }[] } {
  const g = new Session(p.level!, p.seed + t * 1009);
  const acts = [...p.acts![t]];
  const ended: { text: string; loss: number; good: number; total: number }[] = [];
  let done = 0;
  while (done < p.hands!) {
    g.deal();
    while (!g.hand.done) {
      if (!g.waitingForHero) g.stepOpponent();
      else if (acts.length) g.apply(acts.shift()!);
      else return { g, done, ended };
    }
    done++;
    const names = g.seats.map((x) => x.opponent?.name ?? "You");
    const ds = withRules(g.record, gradeHand(g.record, HERO, g.level.typical), g.level.typical);
    // The first day’s game isn’t graded.
    const bad = p.slug === "how-a-hand-works" ? [] : ds.filter((d) => d.verdict === "mistake" || d.verdict === "big mistake");
    const shown = g.hand.showdown ? g.hand.players.flatMap((x, i) => (x.folded || i === HERO ? [] : [`${names[i]} showed ${cardsLabel(g.hand.setup.holes[i])}`])) : [];
    ended.push({
      loss: ds.reduce((a, d) => a + Math.min(LOSS_CAP, d.loss), 0), good: ds.length - bad.length, total: ds.length,
      text: `Table ${t + 1}, hand ${done} over: ${cardsLabel(g.hand.setup.holes[HERO])}${g.hand.street ? ` on ${cardsLabel(boardOf(g.hand))}` : ""}, you ${g.hand.net[HERO] >= 0 ? "won" : "lost"} $${Math.abs(g.hand.net[HERO])}.${shown.length ? ` ${shown.join(", ")}.` : ""}`
        + bad.map((d) => `\n    ${d.verdict.toUpperCase()} on the ${STREET_NAMES[d.street].toLowerCase()}: you chose to ${actionWords(d.action, d.street, d.toCall > 0)}. Better: ${actionWords(d.best, d.street, d.toCall > 0)}. ${d.rule ? `${d.rule} In numbers: ` : ""}${d.why}`).join(""),
    });
  }
  return { g, done, ended };
}

function show(p: Pending): void {
  if (p.kind === "play") {
    let open = 0;
    p.acts!.forEach((_, t) => {
      const { g, done } = openTable(p, t);
      if (done >= p.hands!) return;
      open++;
      say(handText(g.hand, g.seats.map((x) => x.opponent?.name ?? "You"), `[table ${t + 1}, hand ${done + 1} of ${p.hands}] ${STREET_NAMES[g.hand.street]}.`));
    });
    if (open) say(`\n${open} decisions waiting. Answer them in this order, for example: answer f c r8`);
    return;
  }
  if (p.kind === "practice" || p.kind === "exam") {
    for (let i = 0; i < p.count; i++) {
      const run = runFor(p, i);
      const next = run.prepare();
      const { view, question } = run.place(next);
      if (question) say(questionText(question, i + 1), viewText(view));
      else {
        const { hand, names } = next as Exclude<typeof next, { question: unknown }>;
        say(handText(hand, names, `[${i + 1}] ${STREET_NAMES[hand.street]}.`, view.seats.flatMap((s) => (s.note ? [`${s.name} is a ${s.note.toLowerCase()}`] : []))));
      }
    }
  } else questionsFor(p).forEach((q, i) => say(questionText(q, i + 1)));
  say(`\nAnswer all ${p.kind === "practice" || p.kind === "exam" ? p.count : questionsFor(p).length} in order. Use the choice number, or f fold, c call or check, r24 bet or raise to $24.`);
}

function begin(p: Pending): void {
  me.pending = p;
  me.runs++;
  show(p);
}

// ---------------------------------------------------------------- marking

function finish(what: string, good: number, total: number): void {
  me.log.push({ what, score: `${good} of ${total}`, share: good / total });
  me.pending = null;
  say(`\n${what}: ${good} of ${total}.`);
}

function answer(given: string[]): void {
  const p = me.pending;
  if (!p) return say("Nothing is waiting for an answer.");
  if (p.kind === "play") {
    const open = p.acts!.flatMap((_, t) => {
      const x = openTable(p, t);
      return x.done < p.hands! ? [{ t, s: x.g.hand, before: x.ended.length }] : [];
    });
    if (given.length !== open.length) return say(`${open.length} decisions are waiting, but you gave ${given.length}. Try again.`);
    const actions = open.map(({ s }, i) => parseAction(given[i], s));
    open.forEach(({ t }, i) => p.acts![t].push(actions[i]));
    for (const { t, before } of open) for (const e of openTable(p, t).ended.slice(before)) say(e.text);
    const all = p.acts!.map((_, t) => openTable(p, t));
    if (all.some((x) => x.done < p.hands!)) {
      say("");
      return show(p);
    }
    const hands = all.flatMap((x) => x.ended);
    const loss = hands.reduce((a, h) => a + h.loss, 0) / hands.length;
    me.loss.push(...hands.map((h) => ({ level: p.level!, loss: h.loss })));
    say(`\nThat’s ${hands.length} hands at level ${p.level}, ${levelById(p.level!).name.toLowerCase()}. Rating for these hands: about ${Math.round(ratingForLoss(p.level!, loss))}.`);
    return finish(`game, level ${p.level}, rating ${Math.round(ratingForLoss(p.level!, loss))}`, hands.reduce((a, h) => a + h.good, 0), hands.reduce((a, h) => a + h.total, 0));
  }
  if (p.kind === "practice" || p.kind === "exam") {
    if (given.length !== p.count) return say(`${p.count} answers are needed, but you gave ${given.length}. Try again.`);
    let good = 0;
    const lines: string[] = [];
    for (let i = 0; i < p.count; i++) {
      const run = runFor(p, i);
      const { question } = run.place(run.prepare());
      if (question) {
        const right = Number(given[i]) - 1 === question.answer;
        good += right ? 1 : 0;
        lines.push(`[${i + 1}] ${right ? "Right." : `No, it’s ${question.choices[question.answer]}. ${question.explain}`}`);
      } else {
        const { feedback } = run.act(parseAction(given[i], run.hand!));
        good += feedback!.good ? 1 : 0;
        lines.push(`[${i + 1}] ${feedback!.good ? "Good." : "Not this time."} ${feedback!.note}`);
      }
    }
    if (p.kind === "practice") say(...lines);
    return finish(p.kind === "exam" ? "exam" : `practice ${p.slug}`, good, p.count);
  }
  const questions = questionsFor(p);
  if (given.length !== questions.length) return say(`${questions.length} answers are needed, but you gave ${given.length}. Try again.`);
  let good = 0;
  questions.forEach((q, i) => {
    const right = Number(given[i]) - 1 === q.answer;
    good += right ? 1 : 0;
    if (q.id) me.missed = right ? me.missed.filter((m) => m !== q.id) : [...new Set([...me.missed, q.id])];
    say(`[${i + 1}] ${right ? "Right." : `No, it’s "${q.choices[q.answer]}".`} ${right && p.kind !== "day" ? "" : q.explain}`);
  });
  finish(`${p.kind === "day" ? "lesson hands" : p.kind} ${p.slug}`, good, questions.length);
}

// ---------------------------------------------------------------- commands

/** A chart in words: what the app shows as a grid. */
function chartText({ seat, raiser }: { seat: string; raiser?: string }): string {
  const { raise, call } = chartFor({ kind: raiser ? "raised" : "open", position: seat as Position, raiser: (raiser as Position) ?? null });
  const words = (hands: Iterable<string>) => [...hands].join(" ");
  return raiser
    ? `(Chart, from ${seat} against a raise from ${raiser}. Re-raise: ${words(raise)}. Call: ${words(call)}. Fold the rest.)`
    : `(Chart. Raise these from ${seat}: ${OPEN_TEXT.find(([p]) => p === seat)?.[1]}. "66+" means sixes and every higher pair, "ATs+" means AT suited up to AK suited.)`;
}

const seed = 7000 + me.runs * 131 + [...name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % 9999;

switch (command) {
  case "day": {
    const slug = slugOf(args[0]);
    const c = CHAPTERS[Number(args[0]) - 1];
    const lesson = readLesson(slug);
    let n = 0;
    say(`DAY ${args[0]}: ${c.title}`, lesson.intro);
    for (const b of lesson.blocks) {
      if (b.type === "text") say(plain(b.html));
      if (b.type === "more") say(`(Optional reading, folded away: "${b.title}". Not needed for the practice or the quick check.)`);
      if (b.type === "hand") say("", questionText(b.question, ++n));
      if (b.type === "diagram") say(b.diagram.kind === "range" ? chartText(b.diagram) : "(A picture of the same thing.)");
      if (b.type === "worked") {
        say("", `WORKED HAND: ${b.worked.title}`);
        for (const st of b.worked.steps) say(`  ${st.street}: ${st.text}${st.ask ? ` ${st.ask.question} Best: ${st.ask.choices[st.ask.answer]}. ${st.ask.why}` : ""}`);
      }
    }
    say("", "REMEMBER", ...lesson.remember.map((r) => `- ${plain(r)}`));
    me.pending = n ? { kind: "day", slug, seed, count: n } : null;
    if (n) say(`\nAnswer the ${n} numbered questions above, in order, with their choice numbers.`);
    break;
  }
  case "warmup": begin({ kind: "warmup", slug: slugOf(args[0]), seed, count: 5 }); break;
  case "check": begin({ kind: "check", slug: slugOf(args[0]), seed, count: 10 }); break;
  case "practice": {
    const slug = slugOf(args[0]);
    const r = RECIPES[slug];
    if (r.kind === "game") {
      say(`Today’s practice is a game: play ${r.level} 5 ${Math.ceil(Math.min(r.count, 30) / 5)}`);
      break;
    }
    say(r.brief, ...r.tips.map((t) => `- ${t}`), "");
    begin({ kind: "practice", slug, seed, count: Number(args[1] ?? 10) });
    break;
  }
  case "play": {
    const tables = Number(args[1] ?? 5);
    begin({ kind: "play", slug: "", seed, count: 0, level: Number(args[0] ?? 1) as LevelId, hands: Number(args[2] ?? 5), acts: Array.from({ length: tables }, () => []) });
    break;
  }
  case "exam": begin({ kind: "exam", slug: "", seed: { A: 440_000, B: 880_000, C: 220_000 }[args[0]?.toUpperCase()] ?? 440_000, count: 36 }); break;
  case "show": if (me.pending) show(me.pending); break;
  case "answer": answer(args.flatMap((a) => a.split(/[\s,]+/)).filter(Boolean)); break;
  case "word": {
    const want = args.join(" ").toLowerCase();
    const found = readGlossary().filter((t) => t.term.toLowerCase() === want || t.also.some((a) => a.toLowerCase() === want));
    say(...(found.length ? found.map((t) => `${t.term}: ${t.def} "${t.say}"`) : [`"${want}" isn’t in the glossary.`]));
    me.log.push({ what: `looked up "${want}"`, score: found.length ? "found" : "missing", share: found.length ? 1 : 0 });
    break;
  }
  case "report": {
    say(...me.log.map((l) => `${l.what}: ${l.score}`));
    break;
  }
  default: say(`Unknown command "${command}".`);
}
mkdirSync(DIR, { recursive: true });
writeFileSync(FILE, JSON.stringify(me));
