/** Drills set at a real table: read the situation, then pick the right play. */
import { Category, categoryOf, describeHolding, evaluate } from "@/engine/evaluate";
import { ALL_COMBOS, type Weights } from "@/engine/ranges";
import { pick, type Rng } from "@/engine/rng";
import { boardOf, legalActions, POSITION_NAMES, positionOf, potOf, STREET_NAMES, type Action, type HandState } from "@/engine/table";
import type { TableDrillId } from "@/content/titles";
import { still, viewOf } from "@/game/protocol";
import { HERO } from "@/game/session";
import { gradeDecision } from "@/grading/grade";
import { balancedPlay, type FAST } from "@/solver/spot";
import type { Style } from "@/opponents/profile";
import { textureOf, textureWord } from "@/strategy/board";
import { preflopSpot, standardRaise } from "@/strategy/preflop";
import { facing, findSpot, onlyRival, type Kind, type Spot, type SpotFilter } from "./finder";
import type { Quiz } from "./quizzes";
import { RECIPES, type QuizRecipe } from "./recipes";
import { groupOf } from "./taught";

type Find = (rng: Rng) => SpotFilter;
/** The same hands the practice tables of these days deal. */
const from = (...slugs: string[]): Find[] => slugs.flatMap((slug) => {
  const r = RECIPES[slug];
  return r.kind === "spots" ? r.finds : [];
});

// ---------------------------------------------------------------- telling the story

const cap = (t: string) => t[0].toUpperCase() + t.slice(1);
const list = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);

/** The betting so far, a line for each street: "Flop: Ana checked, you bet $12 and two players called." */
export function story(s: HandState, names: readonly string[]): string[] {
  const n = s.players.length;
  const who = (seat: number) => (seat === HERO ? "you" : names[seat]);
  const lines: string[] = [];
  for (let street = 0; street <= s.street; street++) {
    // Players who do the same thing one after another share a phrase.
    const did: { seats: number[]; text: string }[] = [];
    for (const e of s.events) {
      if (e.type !== "action" || e.street !== street || (e.action === "fold" && street === 0)) continue;
      const all = e.allIn && e.action !== "fold" ? ", all in" : "";
      const text = { fold: "folded", check: "checked", call: "called", bet: `bet $${e.to}`, raise: `raised to $${e.to}` }[e.action] + all;
      const last = did[did.length - 1];
      if (last?.text === text) last.seats.push(e.seat);
      else did.push({ seats: [e.seat], text });
    }
    if (street === 0 && !did.length) return [s.events.some((e) => e.type === "action") ? "Everyone before you has folded." : "You’re first to act."];
    const passed = did.length === 1 && did[0].text === "checked" && street < s.street;
    const phrases = did.map(({ seats, text }) => {
      const others = seats.filter((x) => x !== HERO).length;
      const people = others > 3 ? `${seats.includes(HERO) ? "you and " : ""}${COUNT[others]} players` : list(seats.map(who));
      const from = street === 0 && /^raised/.test(text) && seats[0] !== HERO ? ` from the ${POSITION_NAMES[positionOf(seats[0], s.setup.button, n)]}`.replace("from the under", "from under") : "";
      return `${people} ${text}${from}`;
    });
    lines.push(`${street ? STREET_NAMES[street] : "Before the flop"}: ${passed ? (did[0].seats.length > 2 ? "everyone checked" : "you both checked") : phrases.length ? phrases.join(", ") : "you’re first to act"}.`);
  }
  return lines;
}
const COUNT = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight"];

const seatOf = (s: HandState) => `You’re ${s.setup.button === HERO ? "on" : "in"} the ${POSITION_NAMES[positionOf(HERO, s.setup.button, s.players.length)]} with $${s.players[HERO].stack} behind.`.replace("in the under", "under");

// ---------------------------------------------------------------- the choices

interface Choice { kind: Kind; text: string }

/** The amount the lessons would use, or null when nobody can raise. */
function raiseTo(s: HandState): number | null {
  const legal = legalActions(s);
  if (!legal.canRaise) return null;
  const board = boardOf(s);
  const share = s.street > 1 ? 0.67 : s.players.filter((p) => !p.folded).length > 3 ? 0.75 : { dry: 0.35, medium: 0.5, wet: 0.67 }[textureWord(textureOf(board))];
  const to = s.street === 0 ? standardRaise(preflopSpot(s, HERO)) * s.setup.bigBlind : facing(s) ? s.currentBet * 3 : potOf(s) * share;
  // Nobody bets $47. And once most of the stack is going in, the rest goes with it.
  const neat = to < 25 ? Math.round(to) : Math.round(to / 5) * 5;
  return neat > legal.maxTo * 0.6 ? legal.maxTo : Math.max(legal.minTo, neat);
}

const raiseWords = (s: HandState, to: number) =>
  to >= legalActions(s).maxTo ? `All in for $${to}` : s.street > 0 && !facing(s) ? `Bet $${to}` : `Raise to $${to}`;

/** A bet with each reason for it. */
const betWords = (s: HandState, to: number) => {
  const words = to >= legalActions(s).maxTo ? "All in" : raiseWords(s, to);
  return [`${words} for value`, `${words} as a bluff`];
};

/** Every play on offer. A bet comes with its reason, so the reason has to be right as well. */
function choicesFor(spot: Spot): { choices: Choice[]; answer: number } | null {
  const s = spot.hand;
  const owed = facing(s);
  const { kind } = spot.best;
  const to = raiseTo(s);
  const choices: Choice[] = legalActions(s).canCheck ? [{ kind: "check", text: "Check" }] : [{ kind: "fold", text: "Fold" }, { kind: "call", text: `Call $${owed}` }];
  const reasoned = s.street > 0 && !owed;
  if (to !== null) for (const text of reasoned ? betWords(s, to) : [raiseWords(s, to)]) choices.push({ kind: "raise", text });
  const first = choices.findIndex((c) => c.kind === kind);
  if (first < 0) return null;
  if (!reasoned || kind !== "raise") return { choices, answer: first };
  const group = groupOf(s.setup.holes[HERO], boardOf(s));
  if (group === "small pair" || group === "middle pair") return null;
  return { choices, answer: first + (group === "nothing" ? 1 : 0) };
}

/** Some kinds of hand are rare. Rather than keep someone waiting, look for another kind. */
function search(f: SpotFilter, rng: Rng, budgetMs = 250): Spot | null {
  try {
    return findSpot(f, rng, budgetMs);
  } catch {
    return null;
  }
}

/** The learner's hand in words. A pair on the board is everyone's, so it doesn't count as theirs. */
function holding(s: HandState): string {
  const hole = s.setup.holes[HERO];
  const board = boardOf(s);
  return categoryOf(evaluate([...hole, ...board])) === Category.TwoPair && groupOf(hole, board) !== "very strong"
    ? "The pair on the board belongs to everyone, so you really have one pair." : `You have ${describeHolding(hole, board)}.`;
}

/** A question about a hand where the lessons and the numbers agree on one play. */
function ask(rng: Rng, finds: Find[], about: (spot: Spot) => string | null): Quiz {
  for (;;) {
    const spot = search(pick(rng, finds)(rng), rng);
    if (!spot) continue;
    // Where two plays are fine, there's no single answer to ask for.
    if ((spot.lesson && spot.lesson.plays.length > 1) || spot.best.gap < 0.03) continue;
    const found = choicesFor(spot);
    if (!found) continue;
    const s = spot.hand;
    const right: Action = spot.best.kind === "raise" ? { type: "raise", to: raiseTo(s)! } : { type: spot.best.kind };
    const note = about(spot);
    return {
      view: still(viewOf(s, spot.names, HERO)),
      question: {
        text: `${seatOf(s)} What’s your play?`, lines: [...story(s, spot.names), ...(note ? [note] : [])],
        choices: found.choices.map((c) => c.text), answer: found.answer,
        explain: spot.lesson ? `${holding(s)} ${spot.lesson.because}` : gradeDecision(s, right, spot.read, spot.record.actions.length).why,
      },
    };
  }
}

// ---------------------------------------------------------------- what you know about them

const HABITS: Partial<Record<Style, string[]>> = {
  station: ["calls nearly every bet, even with a small pair, and hardly ever raises", "has called all the way to the river four times tonight and shown a weak pair each time"],
  nit: ["has played three hands in two hours and folds to most bets", "waits for very good cards, and hasn’t shown a bluff all night"],
  maniac: ["plays most hands, and bets or raises nearly every time it’s checked to them", "has raised half the hands tonight and shown three bluffs"],
};

function habit(rng: Rng, spot: Spot): string | null {
  const o = spot.opponents[onlyRival(spot.hand)];
  const known = o && HABITS[o.style];
  return known ? `${o.name} ${pick(rng, known)}.` : null;
}

// ---------------------------------------------------------------- balanced play

const share = (x: number) => `${Math.round(x * 100)}%`;

/** How much of a range a hand beats, counting ties as half. */
function beats(hole: readonly number[], board: readonly number[], range: Weights): number {
  const mine = evaluate([...hole, ...board]);
  let won = 0, all = 0;
  ALL_COMBOS.forEach(([a, b], i) => {
    if (!range[i] || hole.includes(a) || hole.includes(b)) return;
    const theirs = evaluate([a, b, ...board]);
    all += range[i];
    won += range[i] * (mine > theirs ? 1 : mine === theirs ? 0.5 : 0);
  });
  return all ? won / all : 0;
}

/** The river against someone who gives nothing away. The solver's answer has to be one clear play. */
function balanced(rng: Rng): Quiz {
  const wanted = pick(rng, ["call", "fold", "check", "bet", "bet"] as const);
  const bettor = wanted === "call" || wanted === "fold";
  for (let tries = 0; ; tries++) {
    const spot = search({ level: 6, street: 3, clear: -1, at: (s) => onlyRival(s) > 0 && (bettor ? facing(s) > 0 && s.players[HERO].bet === 0 : !facing(s)) }, rng);
    if (!spot) continue;
    const s = spot.hand;
    const pot = potOf(s);
    const owed = facing(s);
    // A rough answer rules most hands out. The rest are solved properly.
    const solved = clearPlay(spot, ROUGH, 0.6, 0.01) && clearPlay(spot, EXACT, 0.85, 0.02);
    if (!solved) continue;
    const { kind, often, to, size } = solved;
    const name = spot.names[onlyRival(s)];
    const board = boardOf(s);
    const hole = s.setup.holes[HERO];
    const ahead = beats(hole, board, spot.read.rangeFor(onlyRival(s), board));
    const place = beats(hole, board, spot.read.rangeFor(HERO, board));
    const got = kind !== "raise" ? kind : owed ? "raise" : ahead >= 0.5 ? "value" : ahead < 0.3 ? "bluff" : null;
    // The wanted answer keeps the mix even, until it takes too long to find.
    const suits = got === wanted || (kind === "raise" && (wanted === "bet" || wanted === "call"));
    if (!got || (!suits && tries < 60)) continue;
    // Their bet as a share of the pot sets how many hands are enough to call.
    const keep = (pot - owed) / pot;
    // Keep to hands where the lesson's own question, "is it in the better part of my range?", gives the answer.
    if ((got === "call" && place < 1 - keep) || (got === "fold" && place > 1 - keep) || (got === "raise" && place < 0.9)) continue;
    const few = ahead < 0.05 ? "almost nothing" : `only ${share(ahead)} of what`;
    const why = {
      call: `The baseline keeps about ${share(keep)} of its hands against this bet, and yours beats ${share(place)} of the hands you could have here. Call: you only need to win ${share(owed / (pot + owed))} of the time.`,
      fold: `The baseline keeps about ${share(keep)} of its hands against this bet, and yours beats only ${share(place)} of the hands you could have here. Fold it, and call with better ones.`,
      raise: `Your hand beats ${share(place)} of the hands you could have here. The very best ones raise, because worse hands will pay.`,
      check: ahead > 0.3 ? `Your hand beats about ${share(ahead)} of what ${name} can have. Better hands would call a bet and worse ones would fold, so take the showdown.` : "Your hand is weak, but it isn’t one of the best bluffs. Hands like this one check and give up.",
      value: `Your hand beats about ${share(ahead)} of what ${name} can have, so bet for value.${size > 0.8 ? " It’s strong enough for a big bet." : size > 0 ? " A smaller bet keeps the worse hands in." : ""}`,
      bluff: `Your hand beats ${few} ${name} can have, so it can’t win by checking. That makes it one of the bluffs that go with your good hands.`,
    }[got];
    const choices = owed ? ["Fold", `Call $${owed}`, ...(to ? [raiseWords(s, to)] : [])] : ["Check", ...(to ? betWords(s, to) : [])];
    return {
      view: still(viewOf(s, spot.names, HERO)),
      question: {
        text: `${seatOf(s)} What does balanced play do?`,
        lines: [...story(s, spot.names), `${name} bluffs about as often as they should, and gives nothing away.`],
        choices, answer: { fold: 0, check: 0, call: 1, value: 1, raise: 2, bluff: 2 }[got],
        explain: `${why} The solver plays it this way ${often >= 0.97 ? "nearly every time" : `about ${share(often)} of the time`}.`,
      },
    };
  }
}

const ROUGH: typeof FAST = { turn: 25, river: 25, cards: 13 };
const EXACT: typeof FAST = { turn: 120, river: 120, cards: 24 };

/** The kind of play the solver settles on, or null when it mixes or the next best is close. */
function clearPlay({ hand: s, read }: Spot, effort: typeof FAST, atLeast: number, gap: number) {
  const play = balancedPlay(s, read, effort);
  if (!play) return null;
  const kinds = new Map<Kind, { often: number; ev: number }>();
  for (const c of play.choices) {
    const k = kinds.get(c.action.type);
    kinds.set(c.action.type, { often: (k?.often ?? 0) + c.share, ev: Math.max(k?.ev ?? -Infinity, c.ev) });
  }
  const [[kind, top], next] = [...kinds].sort((a, b) => b[1].ev - a[1].ev);
  if (!next || top.often < atLeast || top.ev - next[1].ev < potOf(s) * gap) return null;
  const raises = play.choices.flatMap((c) => (c.action.type === "raise" ? [{ to: c.action.to, share: c.share }] : [])).sort((a, b) => b.share - a.share);
  const to = raises[0]?.to ?? 0;
  // The size is only part of the answer when the solver sticks to it.
  return { kind, often: top.often, to, size: raises[0]?.share >= 0.8 ? to / potOf(s) : 0 };
}

// ---------------------------------------------------------------- the five drills

const ORDINARY = "These are ordinary players. They call a lot and rarely bluff.";
const shared = { kind: "quiz", count: 10, goal: 8 } as const;

export const TABLE_RECIPES: Record<TableDrillId, QuizRecipe> = {
  "table-preflop": {
    ...shared, make: (rng) => ask(rng, from("starting-hands", "facing-raises", "limps-and-blinds"), () => null),
    brief: "You’re dropped into a hand before the flop, in any seat. See who has done what, then fold, call or raise.",
    tips: ["What seat are you in?", "Who has raised, and from where?", "How much is behind?"],
  },
  "table-flop": {
    ...shared, make: (rng) => ask(rng, from("flop-with-the-lead", "flop-facing-a-bet", "flop-with-the-lead", "flop-facing-a-bet", "multiway"), (s) => (s.hand.players.filter((p) => !p.folded).length > 3 ? null : ORDINARY)),
    brief: "The flop is out. You raised, or you called, and now it’s your turn.",
    tips: ["Whose flop is it?", "How many opponents are left?", "Which group is your hand in?"],
  },
  "table-late": {
    ...shared, make: (rng) => ask(rng, from("turn-play", "turn-and-river", "facing-big-bets", "bluffing").filter((f) => f(rng).street >= 2), () => ORDINARY),
    brief: "The turn or the river, where the big bets are. Get paid, bluff, call or get out.",
    tips: ["What has the betting said so far?", "What did the last card change?", "Which worse hands would call?"],
  },
  "table-opponent": {
    ...shared, make: (rng) => ask(rng, from("adjusting"), (s) => habit(rng, s)),
    brief: "One opponent is left, and you’ve been watching them. Use what you know.",
    tips: ["Do they fold?", "Do they bluff?", "So which way do you leave the baseline?"],
  },
  "table-balanced": {
    ...shared, goal: 7, make: balanced,
    brief: "The river, against one opponent with no weakness to aim at. The answers come from the solver.",
    tips: ["Where does your hand sit among all the hands you could have?", "How big is the bet? That sets how many hands you keep.", "Bet the best, bluff with some of the worst, and check the middle."],
  },
};
