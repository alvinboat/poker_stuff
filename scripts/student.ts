/**
 * The rules of the course, as someone would apply them who knows only what's taught by
 * the end of each week. Used to check that following the lessons earns good marks.
 */
import { rankOf } from "@/engine/cards";
import { handClass } from "@/engine/ranges";
import type { Rng } from "@/engine/rng";
import { boardOf, legalActions, liveSeats, potOf, type Action, type HandState } from "@/engine/table";
import { HERO } from "@/game/session";
import { groupOf } from "@/practice/taught";
import { drawOuts, textureOf, textureWord } from "@/strategy/board";
import { preflopSpot, soundPlay, standardRaise } from "@/strategy/preflop";

const kindOf = (s: HandState) => groupOf(s.setup.holes[HERO], boardOf(s));

const raiseTo = (s: HandState, to: number): Action => {
  const l = legalActions(s);
  if (!l.canRaise) return l.canCheck ? { type: "check" } : { type: "call" };
  return { type: "raise", to: Math.max(l.minTo, Math.min(l.maxTo, Math.round(to))) };
};
/** A bet or raise of this share of the pot. */
const bet = (s: HandState, share: number) => raiseTo(s, s.currentBet + share * (potOf(s) + legalActions(s).callAmount));
const pass = (s: HandState): Action => ({ type: legalActions(s).canCheck ? "check" : "fold" });
const call = (s: HandState): Action => ({ type: legalActions(s).canCheck ? "check" : "call" });

/** Never played before: likes any ace, picture, pair or two of a suit, and hates folding. */
function beginner(s: HandState, rng: Rng): Action {
  const l = legalActions(s);
  if (s.street === 0) {
    const h = handClass(...s.setup.holes[HERO]);
    if (/^(AA|KK|QQ|AK)/.test(h)) return raiseTo(s, 8);
    const likes = /[AKQ]/.test(h) || h.length === 2 || h[2] === "s" || rng() < 0.2;
    return likes && l.callAmount <= 30 ? call(s) : pass(s);
  }
  const kind = kindOf(s);
  if (l.canCheck) return kind === "very strong" || kind === "strong" ? raiseTo(s, 10) : { type: "check" };
  if (kind === "nothing" && drawOuts(s.setup.holes[HERO], boardOf(s)) < 4) return rng() < 0.25 ? call(s) : pass(s);
  return call(s);
}

/** Day 5 to 7. People misremember a chart now and then, so one hand in ten is played a seat too loose or too tight. */
function chart(s: HandState, rng: Rng): Action {
  const spot = preflopSpot(s, HERO);
  const slip = rng() < 0.1 ? (rng() < 0.5 ? 1 : -1) : 0;
  const play = soundPlay(handClass(...s.setup.holes[HERO]), spot, slip);
  return play === "fold" ? pass(s) : play === "call" ? call(s) : raiseTo(s, standardRaise(spot) * s.setup.bigBlind);
}

const madeLead = (s: HandState): boolean => {
  const raises = s.events.slice(0, s.events.findIndex((e) => e.type === "street")).filter((e) => e.type === "action" && e.action === "raise");
  const last = raises[raises.length - 1];
  return last?.type === "action" && last.seat === HERO;
};

/** Day 8: "Top pair or better, bet half the pot. Smaller pair, call one small bet. Four to a flush or straight, call half the pot once. Nothing, give up." */
function week1(s: HandState): Action {
  const l = legalActions(s);
  const kind = kindOf(s);
  const good = kind === "top pair" || kind === "strong" || kind === "very strong";
  if (l.canCheck) return good ? bet(s, 0.5) : { type: "check" };
  if (good) return kind === "very strong" ? raiseTo(s, s.currentBet * 3) : call(s);
  const small = l.callAmount <= potOf(s) / 4 && s.street === 1;
  const draw = s.street === 1 && drawOuts(s.setup.holes[HERO], boardOf(s)) >= 8 && l.callAmount <= potOf(s) / 3;
  return draw || (kind !== "nothing" && small) ? call(s) : pass(s);
}

/** Day 11 and 15: what can be won later. A good draw on the flop is worth a bet of up to two thirds of the pot, with money behind. */
function hopes(s: HandState, outs: number): number {
  const owed = legalActions(s).callAmount;
  if (s.street === 3 || owed * 5 > s.players[HERO].stack) return 0;
  return s.street === 1 && outs >= 8 ? 0.13 : 0.05;
}

/** Day 15: the smaller the bet, the more you keep. Against a third of the pot that's any pair, any draw and two overcards. */
function keepsSmall(s: HandState): boolean {
  const owed = legalActions(s).callAmount;
  const hole = s.setup.holes[HERO];
  const top = Math.max(...boardOf(s).map(rankOf));
  return s.street === 1 && liveSeats(s).length === 2 && owed <= (potOf(s) - owed) * 0.38
    && (kindOf(s) !== "nothing" || drawOuts(hole, boardOf(s)) >= 4 || hole.every((c) => rankOf(c) > top));
}

/** Days 9 to 16: price of a call, texture, when to bet the flop. */
function week2(s: HandState): Action {
  const l = legalActions(s);
  const kind = kindOf(s);
  const board = boardOf(s);
  const others = liveSeats(s).length - 1;
  const outs = s.street < 3 ? drawOuts(s.setup.holes[HERO], board) : 0;
  const wet = textureWord(textureOf(board)) !== "dry";
  if (l.canCheck) {
    if (kind === "very strong" || kind === "strong" || kind === "top pair") return bet(s, wet ? 0.67 : 0.4);
    if (s.street === 1 && others === 1 && madeLead(s) && (outs >= 4 || rankOf(s.setup.holes[HERO][0]) >= 10 || !wet)) return bet(s, 0.33);
    return { type: "check" };
  }
  const price = l.callAmount / (potOf(s) + l.callAmount);
  if (kind === "very strong") return raiseTo(s, s.currentBet * 3);
  if (kind === "strong" || kind === "top pair") return call(s);
  if (outs * 0.02 + hopes(s, outs) >= price) return call(s);
  return keepsSmall(s) || (kind === "middle pair" && price <= 0.25) ? call(s) : pass(s);
}

/** Days 17 to 23: ranges, sizes, the turn and river, big bets, bluffs. */
function week3(s: HandState): Action {
  const l = legalActions(s);
  const kind = kindOf(s);
  const board = boardOf(s);
  const others = liveSeats(s).length - 1;
  const outs = s.street < 3 ? drawOuts(s.setup.holes[HERO], board) : 0;
  const texture = textureWord(textureOf(board));
  const size = s.street === 3 || texture === "wet" ? 0.67 : texture === "medium" ? 0.55 : 0.4;
  const pot = potOf(s);
  if (l.canCheck) {
    if (kind === "very strong" || kind === "strong") return bet(s, others > 1 ? 0.7 : size);
    // Two streets with a medium hand, not three.
    if (kind === "top pair") return s.street < 3 ? bet(s, size) : bet(s, 0.4);
    if (others === 1 && outs >= 8 && s.street < 3) return bet(s, 0.5);
    if (s.street === 1 && others === 1 && madeLead(s) && texture === "dry") return bet(s, 0.33);
    return { type: "check" };
  }
  const price = l.callAmount / (pot + l.callAmount);
  const raisedMe = s.players[HERO].bet > 0;
  const deep = Math.min(s.players[HERO].stack, 400) / pot;
  if (kind === "very strong") return raiseTo(s, s.currentBet * 3);
  if (kind === "strong" || kind === "top pair") {
    if (raisedMe && s.street >= 2) return pass(s);
    if (s.street >= 2 && price > 0.3 && kind === "top pair") return pass(s);
    if (raisedMe && kind === "top pair" && deep > 1) return pass(s);
    return call(s);
  }
  if (outs * 0.02 + hopes(s, outs) >= price) return call(s);
  return keepsSmall(s) || (kind === "middle pair" && price <= (s.street === 1 ? 0.25 : 0.2)) ? call(s) : pass(s);
}

/** Days 24 to 30: with several players, every hand moves down a step. */
function week4(s: HandState): Action {
  const others = liveSeats(s).length - 1;
  if (others < 2) return week3(s);
  const l = legalActions(s);
  const kind = kindOf(s);
  if (l.canCheck) {
    if (kind === "very strong" || kind === "strong") return bet(s, 0.75);
    return kind === "top pair" && others < 4 && s.street < 3 ? bet(s, 0.6) : { type: "check" };
  }
  const price = l.callAmount / (potOf(s) + l.callAmount);
  if (kind === "middle pair") return price <= 0.15 ? call(s) : pass(s);
  if (kind === "top pair" && s.street >= 2 && price > 0.22) return pass(s);
  return week3(s);
}

/** How each week's student plays. Week 0 is someone who has never played. */
export const WEEKS = [beginner, (s: HandState, r: Rng) => (s.street ? week1(s) : chart(s, r)), (s: HandState, r: Rng) => (s.street ? week2(s) : chart(s, r)),
  (s: HandState, r: Rng) => (s.street ? week3(s) : chart(s, r)), (s: HandState, r: Rng) => (s.street ? week4(s) : chart(s, r))];
