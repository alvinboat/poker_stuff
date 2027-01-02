/**
 * What each day's lesson says to do, as short rules. A practice table only deals
 * hands where the lesson's rule and the calculated best play agree, so following
 * the lesson always works there. Its reason is what the learner is told.
 */
import { rankOf, suitOf, type Card } from "@/engine/cards";
import { Category, categoryOf, evaluate } from "@/engine/evaluate";
import { act, boardOf, potOf, startHand, type HandRecord, type HandState } from "@/engine/table";
import { doing } from "@/grading/explain";
import type { Decision } from "@/grading/grade";
import { HERO } from "@/game/session";
import { drawOuts, groupOf, textureOf, textureWord } from "@/strategy/board";
import type { Traits } from "@/strategy/preflop";
import { calledFlop, facing, facingShare, hasLead, heroActed, rivals, type Kind } from "./finder";

export interface Lesson {
  /** Plays the lesson supports here. Empty when it doesn't settle the question. */
  plays: readonly Kind[];
  because: string;
}
export type Rule = (s: HandState) => Lesson;

const QUEEN = 10;

// ---------------------------------------------------------------- reading the hand

const hole = (s: HandState) => s.setup.holes[HERO];
const group = (s: HandState) => groupOf(hole(s), boardOf(s));
const outs = (s: HandState) => drawOuts(hole(s), boardOf(s));
const overcards = (s: HandState) => {
  const top = Math.max(...boardOf(s).map(rankOf));
  return new Set(hole(s).map(rankOf).filter((r) => r > top)).size;
};
const wet = (s: HandState) => textureWord(textureOf(boardOf(s))) === "wet";
/** The last card put a third or fourth card of one suit on the board, or four that nearly make a straight. */
function scary(s: HandState): boolean {
  const board = boardOf(s);
  const last = board[board.length - 1];
  if (board.filter((c) => suitOf(c) === suitOf(last)).length >= 3) return true;
  const ranks = [...new Set(board.map(rankOf))];
  return ranks.some((low) => ranks.filter((r) => r >= low && r < low + 5).length >= 4 && rankOf(last) >= low && rankOf(last) < low + 5);
}
/** The last card is an ace or king, higher than anything before it. */
const helpsRaiser = (s: HandState) => {
  const ranks = boardOf(s).map(rankOf);
  const last = ranks.pop()!;
  return last > QUEEN && last > Math.max(...ranks);
};
/** The flop alone already makes a straight or flush possible. */
const dangerous = (s: HandState) => {
  const board = boardOf(s).slice(0, 3);
  const ranks = board.map(rankOf);
  return textureOf(board).suited >= 3 || (new Set(ranks).size === 3 && Math.max(...ranks) - Math.min(...ranks) <= 4);
};
/** Nobody still in the hand acts after the learner on this street. */
const lastToAct = (s: HandState) => {
  const n = s.players.length;
  const after = (seat: number) => (seat - s.setup.button - 1 + n) % n;
  return s.players.every((p, i) => i === HERO || p.folded || after(i) < after(HERO));
};
/** The most that can still be won after calling. */
const behind = (s: HandState) =>
  Math.min(s.players[HERO].stack - facing(s), Math.max(0, ...s.players.filter((p, i) => i !== HERO && !p.folded).map((p) => p.stack)));
const percent = (x: number) => `${Math.round(x * 100)}%`;

const say = (because: string, ...plays: Kind[]): Lesson => ({ plays, because });
const unsettled: Lesson = { plays: [], because: "" };

// ---------------------------------------------------------------- one rule for each day

/** Chance of getting there on the next card, or by the river when no more betting is possible. */
function chances(s: HandState) {
  const sure = outs(s);
  const hopeful = sure + overcards(s) * 3;
  const left = 50 - boardOf(s).length;
  const both = s.street === 1 && behind(s) <= 0;
  const chance = (n: number) => (both ? 1 - ((left - n) / left) * ((left - 1 - n) / (left - 1)) : n / left);
  return { sure, hopeful, low: chance(sure), high: chance(hopeful), both };
}

const potOdds: Rule = (s) => {
  const call = facing(s);
  const total = potOf(s) + call;
  const need = call / total;
  const c = chances(s);
  const sum = `${c.sure} outs${c.hopeful > c.sure ? `, or ${c.hopeful} if your high cards are good,` : ""} is about ${percent(c.low)}${c.hopeful > c.sure ? ` to ${percent(c.high)}` : ""} ${c.both ? "with two cards to come" : "for the next card"}. $${call} into a final pot of $${total} needs ${percent(need)}.`;
  if (c.low >= need) return say(`${sum} The price is right.`, "call", "raise");
  return c.high < need - 0.02 ? say(`${sum} The price is wrong.`, "fold") : unsettled;
};

const impliedOdds: Rule = (s) => {
  const call = facing(s);
  if (s.street === 0) {
    const raiser = Math.max(...s.players.map((p, i) => (i !== HERO && p.bet === s.currentBet ? p.stack : 0)));
    const times = Math.min(s.players[HERO].stack, raiser) / call;
    const sum = `There’s about ${Math.round(times)} times the call behind, and a small pair needs 15.`;
    return times >= 15 ? say(`${sum} Call and hope for a set.`, "call") : times <= 12 ? say(`${sum} Fold.`, "fold") : unsettled;
  }
  const c = chances(s);
  const pot = potOf(s);
  const money = Math.max(0, behind(s));
  /** What has to be won later, on average, for the call to break even. */
  const missing = (p: number) => Math.round((call * (1 - p)) / p - pot);
  if (missing(c.low) <= 0) return say(`The price is right on its own: ${c.sure} outs is about ${percent(c.low)}${c.both ? " with two cards to come" : ""}, and you need ${percent(call / (pot + call))}.`, "call", "raise");
  const sum = `The price alone is short. You’d need to win about $${missing(c.low)} more when you hit, and there’s $${money} left to win.`;
  if (missing(c.low) <= money * 0.25) return say(`${sum} That’s realistic.`, "call", "raise");
  return missing(c.high) >= money * 0.6 ? say(`${sum} That’s too much to hope for.`, "fold") : unsettled;
};

const flopLead: Rule = (s) => {
  const g = group(s);
  const n = rivals(s);
  const top = Math.max(...boardOf(s).map(rankOf));
  if (g === "very strong") return say("Two pair or better: bet for value.", "raise");
  if (g === "strong") return dangerous(s) && n > 1 ? unsettled : say(dangerous(s) ? "A good pair: bet once, and slow down if they call or raise." : "A good pair: worse hands will call, so bet.", "raise");
  if (g === "top pair") return n === 1 && !dangerous(s) ? say("Top pair against one opponent: bet for value.", "raise") : unsettled;
  if (outs(s) >= 8) return n <= 2 ? say("A good draw is the best kind of miss: they may fold, and you can still get there.", "raise") : unsettled;
  if (n >= 3) return say("With three or more opponents, somebody usually has something. Bet only with a real hand.", "check");
  if (n === 2) return say("Two opponents and nothing much: check.", "check");
  if (g !== "nothing") return unsettled;
  if (!dangerous(s) && (top >= QUEEN || overcards(s) === 2)) return say("One opponent who has probably missed too: a small bet often wins.", "raise");
  return dangerous(s) && overcards(s) < 2 ? say("This flop already makes a straight or flush possible, and you have little to fall back on: check.", "check") : unsettled;
};

const flopCalled: Rule = (s) => {
  const g = group(s);
  const bet = facingShare(s);
  const draw = outs(s);
  // Three of one suit: the lesson treats pairs without that suit differently, and no single rule covers them.
  const suits = boardOf(s).map(suitOf);
  if (suits.every((x) => x === suits[0]) && g !== "nothing" && !hole(s).some((c) => suitOf(c) === suits[0])) return unsettled;
  if (g === "very strong") return say("Two pair or better: raise, while they still like their hand.", "raise");
  if (g === "strong" || g === "top pair") return say("Top pair or an overpair: call and keep their weaker hands in.", "call");
  if (draw >= 12) return say("Two draws at once: you’re nearly even with top pair. Call or raise.", "call", "raise");
  if (draw >= 8) return bet <= 0.7 && behind(s) >= facing(s) * 5 ? say("A good draw, a normal bet and plenty of money behind: call.", "call") : unsettled;
  if (g === "middle pair") return bet <= 0.6 ? say("Middle pair beats every missed hand: call once.", "call") : unsettled;
  const small = bet <= 0.38;
  if (draw >= 4) return small ? (rivals(s) === 1 ? say("An inside straight draw is enough against a small bet: call.", "call") : unsettled) : overcards(s) === 0 ? say("An inside straight draw is only four outs: fold unless the bet is small.", "fold") : unsettled;
  if (g === "small pair") return small ? (rivals(s) === 1 ? say("The smaller the bet, the more you keep. Against this one, any pair is enough: call.", "call") : unsettled) : bet >= 0.5 ? say("A small pair is worth a small bet, and this is a bigger one: fold.", "fold") : unsettled;
  if (overcards(s) === 2) return rivals(s) === 1 && small && lastToAct(s) ? say("Two overcards, position and a small bet: call once.", "call") : unsettled;
  return overcards(s) === 0 ? say("No pair and no real draw: fold without regret.", "fold") : unsettled;
};

const sizing: Rule = (s) => {
  const g = group(s);
  return (g === "strong" || g === "very strong") && !scary(s) ? say("A hand worse ones will call: bet.", "raise") : unsettled;
};

const turn: Rule = (s) => {
  const g = group(s);
  if (scary(s) && g !== "very strong") return outs(s) >= 8 || g !== "nothing" ? unsettled : say("They’ve already called once and you have nothing: give up.", "check");
  if (g === "very strong") return say("Two pair or better: keep betting.", "raise");
  if (g === "strong") return say("You’re still ahead of the hands that called: bet again.", "raise");
  if (g !== "nothing") return say("A medium hand is worth one or two bets, not three. Check to keep the pot small.", "check");
  if (outs(s) >= 8) return rivals(s) === 1 ? say("You have a good draw, so a bet has two ways to win.", "raise") : unsettled;
  // A new ace or king suits the raiser's story, so some bluffs go on.
  if (helpsRaiser(s)) return unsettled;
  return outs(s) === 0 ? say("They’ve already called once, and you have no hand and no draw: give up.", "check") : unsettled;
};

/** They bet the flop, the learner called, and now they've checked the turn. */
const theyStopped: Rule = (s) => {
  const g = group(s);
  if (scary(s)) return unsettled;
  if (g === "very strong" || g === "strong" || g === "top pair") return say("They’ve stopped betting, so bet your good hands yourself.", "raise");
  if (outs(s) >= 8) return say("They’ve shown doubt, and your draw can still get there if they call: bet.", "raise");
  if (g !== "nothing") return say("You may well be ahead, but few worse hands would call. Check and keep the pot small.", "check");
  return overcards(s) === 2 ? say("They bet once and stopped. This is what you called the flop for: bet.", "raise") : unsettled;
};

const river: Rule = (s) => {
  const g = group(s);
  if (scary(s)) return g === "very strong" ? unsettled : say("The last card helped the hands that were drawing: check.", "check");
  if (g === "very strong" || g === "strong") return say("Worse hands will call, and this is your last chance to be paid: bet.", "raise");
  return g === "top pair" ? unsettled : say("Only better hands would call: check and take the showdown.", "check");
};

/** They bet the river first. */
const riverBet: Rule = (s) => {
  const g = group(s);
  if (scary(s)) return unsettled;
  if (g === "very strong") return say("Worse hands will call a raise, and a call only wins what’s already there: raise.", "raise");
  return g === "strong" || g === "top pair" ? say("Good enough for a small bet. But only better hands would call a raise: just call.", "call") : unsettled;
};

/** Against people who don't bluff enough, which is most of them. A balanced player calls for the baseline instead. */
const bigBets: Rule = (s) => {
  const g = group(s);
  const raised = s.players[HERO].bet > 0;
  if (g !== "very strong" && outs(s) >= 8) return unsettled;
  if (g === "very strong") return scary(s) ? unsettled : say("Two pair or better on a board like this: don’t look for reasons to fold.", "call", "raise");
  if (raised) return say("A raise this late is nearly always better than one pair: fold.", "fold");
  if (g === "strong") return s.street === 2 && facingShare(s) <= 0.75 && !scary(s) ? say("A good pair is worth three normal bets, and this is a normal one: call.", "call") : scary(s) ? say("The card that got there changed things, and now they bet big: fold one pair.", "fold") : unsettled;
  return say(`A big bet from a player who mostly calls means a real hand: ${g === "nothing" ? "fold" : "fold a weaker pair"}.`, "fold");
};

const bluffs: Rule = (s) => {
  if (outs(s) >= 8) return rivals(s) === 1 ? say("One opponent and a good draw: a semi-bluff can win two ways.", "raise") : unsettled;
  if (rivals(s) >= 2) return say("Everyone has to fold, not just one of them: leave it alone.", "check");
  if (s.street === 1 && hasLead(s) && !dangerous(s) && (overcards(s) === 2 || !wet(s))) return say("You raised before the flop, so a bet fits your story, and they’ve probably missed.", "raise");
  return hasLead(s) || outs(s) > 0 ? unsettled : say("No draw, and no story that fits a bet: give up.", "check");
};

const shortStacks: Rule = (s) => {
  const g = group(s);
  const pair = g === "top pair" || g === "strong" || g === "very strong";
  const ratio = Math.min(s.players[HERO].stack, Math.max(...s.players.filter((p, i) => i !== HERO && !p.folded).map((p) => p.stack + p.bet))) / potOf(s);
  if (pair && ratio <= 3) return say("The stacks are under three pots, so top pair or better is enough to go all in.", "raise", ...(facing(s) ? ["call" as const] : []));
  if (g === "nothing" && outs(s) === 0 && overcards(s) === 0) return say("Nothing and no draw: a short stack doesn’t change that.", facing(s) ? "fold" : "check");
  return unsettled;
};

const byType = (style: "station" | "nit" | "maniac"): Rule => (s) => {
  const g = group(s);
  const pair = g === "top pair" || g === "strong" || g === "very strong";
  const nothing = g === "nothing" && outs(s) < 8;
  if (style === "station") return pair ? say("They call with too much: bet every hand you think is best.", "raise") : nothing ? say("They don’t fold, so don’t bluff.", "check") : unsettled;
  if (style === "maniac") {
    if (nothing) return say("They bet too much, but you need something to call with.", "fold");
    return g === "very strong" ? say("They bet too much: keep them betting.", "call", "raise") : pair || g === "middle pair" ? say("They bet too much: call with a decent pair and let them keep going.", "call") : unsettled;
  }
  if (!facing(s)) return pair || (nothing && rivals(s) === 1) ? say("They fold unless they’ve hit: bet the flop once.", "raise") : unsettled;
  return g === "very strong" ? say("They have a real hand, and yours is better than most of them.", "call", "raise") : g === "strong" && facingShare(s) < 0.5 ? unsettled : outs(s) >= 8 ? unsettled : say("A tight player who bets the turn has it: fold.", "fold");
};

const crowd: Rule = (s) => {
  const g = group(s);
  if (!facing(s)) {
    if (g === "very strong" || (g === "strong" && !dangerous(s))) return say("More people to pay you, and more who could catch up: bet.", "raise");
    if (outs(s) >= 8 || g === "top pair" || g === "strong") return unsettled;
    return say("With this many players somebody has something: check.", "check");
  }
  if (g === "very strong") return say("Never slow play in a crowd: raise.", "raise");
  if (g === "strong") return dangerous(s) ? unsettled : say("A good pair is worth a call here, but not a raise.", "call");
  if (outs(s) >= 8) {
    const need = facing(s) / (potOf(s) + facing(s));
    return hole(s).some((c) => rankOf(c) >= QUEEN) && need <= 0.25 ? say("A strong draw and a great price, because others have paid in: call.", "call") : unsettled;
  }
  if (g === "top pair") return unsettled;
  if (g === "middle pair" && facingShare(s) < 0.33) return unsettled;
  return outs(s) >= 4 && facingShare(s) < 0.33 ? unsettled : say("With this many players in, somebody usually has you beaten: fold.", "fold");
};

/** Three of a kind or two pair on the board blurs what everyone has, so the simple rules don't apply. */
const onPlainBoards = (rule: Rule): Rule => (s) => {
  const board = boardOf(s);
  return new Set(board.map(rankOf)).size < board.length - 1 ? unsettled : rule(s);
};

export const TAUGHT = {
  potOdds, impliedOdds, byType: (style: Parameters<typeof byType>[0]) => onPlainBoards(byType(style)),
  flopLead: onPlainBoards(flopLead), flopCalled: onPlainBoards(flopCalled), sizing: onPlainBoards(sizing), turn: onPlainBoards(turn), theyStopped: onPlainBoards(theyStopped),
  river: onPlainBoards(river), riverBet: onPlainBoards(riverBet), bigBets: onPlainBoards(bigBets), bluffs: onPlainBoards(bluffs), shortStacks: onPlainBoards(shortStacks), crowd: onPlainBoards(crowd),
};

/**
 * The rule that fits a decision in an ordinary game, or null when the course doesn't settle it.
 * Two rules depend on who's at the table: strong players bluff, so folding to every big bet is wrong, and the
 * weakest never fold, so betting with nothing is.
 */
export function ruleOfThumb(s: HandState, typical: Traits): Lesson | null {
  if (s.street === 0) return null;
  const several = rivals(s) >= 3;
  if (calledFlop(s) && !facing(s)) return rivals(s) > 1 || (group(s) === "nothing" && typical.stickiness > 0.7) ? null : settled(TAUGHT.theyStopped(s));
  const rule = !facing(s)
    ? s.street === 3 ? (several ? null : TAUGHT.river) : !hasLead(s) ? null : s.street === 2 ? (several ? null : TAUGHT.turn) : several ? TAUGHT.crowd : TAUGHT.flopLead
    : s.street === 1 ? (heroActed(s) ? null : several ? TAUGHT.crowd : TAUGHT.flopCalled)
    : facingShare(s) >= 0.5 || s.players[HERO].bet > 0 ? TAUGHT.bigBets : null;
  const lesson = rule?.(s);
  if (typical.skill >= 0.8 && rule === TAUGHT.bigBets && lesson?.plays.includes("fold")) return null;
  return settled(lesson);
}
const settled = (lesson?: Lesson) => (lesson?.plays.length ? lesson : null);

/**
 * Adds the course's own reason to graded decisions, so the feedback in a game sounds like the lessons.
 * Following a rule is never called a mistake: when the numbers disagree with it, it's a close decision.
 */
export function withRules(record: HandRecord, decisions: Decision[], typical: Traits): Decision[] {
  const s = startHand(record.setup);
  const found = new Map<number, Lesson>();
  record.actions.forEach((a, step) => {
    if (s.toAct === HERO) {
      const lesson = ruleOfThumb(s, typical);
      if (lesson) found.set(step, lesson);
    }
    act(s, a);
  });
  return decisions.map((d) => {
    const lesson = found.get(d.step);
    if (!lesson) return d;
    if (lesson.plays.includes(d.best.type)) return { ...d, rule: lesson.because };
    const followed = lesson.plays.includes(d.action.type) && (d.verdict === "mistake" || d.verdict === "big mistake");
    return followed ? { ...d, verdict: "close", loss: Math.min(d.loss, 0.4), rule: `You followed the rule from the lessons, so this isn’t a mistake. This time the numbers lean towards ${doing(d.best, d.street, d.toCall > 0)}.` } : d;
  });
}
