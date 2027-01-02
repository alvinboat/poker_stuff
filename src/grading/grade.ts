import { equityVsRanges } from "@/engine/equity";
import { Category, categoryOf, evaluate } from "@/engine/evaluate";
import { ALL_CLASSES, handClass } from "@/engine/ranges";
import { seededRng } from "@/engine/rng";
import { act, boardOf, legalActions, startHand, type Action, type HandRecord, type HandState, type Street } from "@/engine/table";
import type { Card } from "@/engine/cards";
import { bookFor } from "@/solver/book";
import { balancedPlay, canSolve, CAREFUL } from "@/solver/spot";
import { analyse, candidateRaises, type Analysis } from "@/strategy/ev";
import { HAND_PERCENTILE } from "@/strategy/hands";
import { isBorderline, preflopSpot, soundPlay, standardRaise, type Play, type PreflopSpot, type Traits } from "@/strategy/preflop";
import { TableRead } from "@/strategy/read";
import { explainAllIn, explainBalanced, explainPostflop, explainPreflop, type Lesson } from "./explain";

export type Verdict = "good" | "close" | "mistake" | "big mistake";
export const VERDICTS: Verdict[] = ["good", "close", "mistake", "big mistake"];

export interface Decision {
  /** Position in the hand's list of actions. */
  step: number;
  street: Street;
  hole: [Card, Card];
  board: Card[];
  pot: number;
  toCall: number;
  action: Action;
  best: Action;
  verdict: Verdict;
  /** Value given up, in big blinds. Can be 0 even when `best` is a different play: the gap was too small to count. */
  loss: number;
  why: string;
  /** The reason in the course's own words, when one of its rules fits. */
  rule?: string;
  lesson: Lesson;
  /** Numbers behind the verdict. Preflop decisions have a chart instead. */
  numbers: { equity: number; required: number; options: { action: Action; ev: number }[] } | null;
}

export const SAMPLES = 1500;

/** Grades every decision one seat has made, using only what that player could know. `done` holds decisions graded earlier. */
export function gradeHand(record: HandRecord, seat: number, typical: Traits, samples = SAMPLES, done: readonly Decision[] = []): Decision[] {
  const s = startHand(record.setup);
  const read = new TableRead(record.setup.stacks.map(() => typical));
  const out: Decision[] = [];
  record.actions.forEach((action, step) => {
    if (s.toAct === seat) out.push(done.find((d) => d.step === step) ?? gradeDecision(s, action, read, step, samples));
    read.observe(s, action);
    act(s, action);
  });
  return out;
}

export function gradeDecision(s: HandState, action: Action, read: TableRead, step = 0, samples = SAMPLES): Decision {
  const seat = s.toAct;
  const base = {
    step,
    street: s.street,
    hole: s.setup.holes[seat],
    board: boardOf(s),
    pot: s.players.reduce((a, p) => a + p.committed, 0),
    toCall: legalActions(s).callAmount,
    action,
  };
  return s.street === 0
    ? { ...base, ...gradePreflop(s, action, read, samples) }
    : { ...base, ...((read.traitsOf(seat).balanced && canSolve(s) && gradeBalanced(s, action, read, samples)) || gradePostflop(s, action, read, samples)) };
}

type Graded = Pick<Decision, "best" | "verdict" | "loss" | "why" | "lesson" | "numbers">;

// ---------------------------------------------------------------- before the flop

const kindOf = (a: Action): Play => (a.type === "check" ? "call" : a.type);

function gradePreflop(s: HandState, action: Action, read: TableRead, samples: number): Graded {
  const seat = s.toAct;
  const spot = preflopSpot(s, seat);
  const legal = legalActions(s);
  // Once a call ends the betting, the charts don't apply. It's a question of price.
  if (!spot.canCheck && spot.currentBet > 1 && spot.behind < spot.toCall * 0.3) return gradeAllIn(s, action, read, samples, spot);

  const hand = handClass(...s.setup.holes[seat]);
  const answer = soundPlay(hand, spot);
  const played = kindOf(action);
  const bb = s.setup.bigBlind;
  const suggested = Math.round(standardRaise(spot) * bb);
  const raiseTo = suggested > legal.maxTo * 0.45 ? legal.maxTo : Math.max(legal.minTo, Math.min(legal.maxTo, suggested));

  let best: Action =
    answer === "raise" && legal.canRaise ? { type: "raise", to: raiseTo }
    : answer === "fold" ? { type: "fold" }
    : { type: legal.canCheck ? "check" : "call" };

  const p = HAND_PERCENTILE[hand];
  let widest = 0;
  for (const h of ALL_CLASSES) if (soundPlay(h, spot) !== (spot.canCheck ? "call" : "fold")) widest = Math.max(widest, HAND_PERCENTILE[h]);
  const depth = Math.max(0, Math.min(1, (widest - p) / Math.max(0.02, widest)));
  const borderline = isBorderline(hand, spot, played);

  let loss = 0;
  if (played === answer || (answer === "raise" && !legal.canRaise && played === "call")) {
    if (action.type === "raise") {
      // Size matters a little: far too small invites everyone, far too big only gets called by better hands.
      const ratio = action.to / Math.max(1, suggested);
      if (action.to < legal.maxTo && ratio < 0.7) loss = 0.25;
      else if (ratio > 2.6 && spot.stack > 40) loss = Math.min(2.5, 0.3 * (ratio - 1.8));
    }
  } else if (borderline) {
    loss = 0.12;
  } else if (answer === "raise" && played === "call") {
    // Limping or just calling with a raising hand: wins less with the best hands.
    loss = 0.25 + 1.4 * depth ** 4;
  } else if (played === "fold") {
    loss = spot.canCheck ? 0.3 : (answer === "raise" ? 0.2 : 0.15) + 4.5 * depth ** 4;
    // Most people only raise for the third time with aces or kings. Without knowing them, folding the rest is never a mistake.
    if (spot.kind === "fourBet" && answer === "call") loss = 0.15;
  } else if (played === "raise" && answer === "call") {
    loss = Math.min(4, 0.3 + (spot.canCheck ? action.type === "raise" ? action.to / bb : 0 : spot.currentBet) * 0.1);
  } else {
    // Playing a hand that should be folded costs more the worse the hand and the bigger the price.
    const reach = Math.max(0, p - widest) / Math.max(0.1, 1 - widest);
    const price = played === "raise" ? Math.max(3, spot.currentBet * 1.2) : spot.toCall;
    loss = Math.max(0.22, Math.min(8, (0.14 + 0.4 * reach) * Math.max(1, price) ** 0.85));
  }

  const verdict: Verdict = loss < 0.05 ? "good" : loss < 0.2 ? "close" : loss < 2 ? "mistake" : "big mistake";
  if (verdict === "good") best = action;
  return {
    best, verdict, loss: round(loss), numbers: null,
    ...explainPreflop({ hand, spot, answer, action, verdict, borderline, bb, suggested }),
  };
}

/** Facing an all-in: compare the chance of winning with the price. */
function gradeAllIn(s: HandState, action: Action, read: TableRead, samples: number, spot: PreflopSpot): Graded {
  const seat = s.toAct;
  const hole = s.setup.holes[seat];
  const bb = s.setup.bigBlind;
  // Whoever has put in more than the big blind is in the hand for real. Leave out players who may still fold.
  const rivals = s.players.flatMap((q, i) => (i !== seat && !q.folded && q.committed > bb ? [i] : []));
  const equity = equityVsRanges(hole, [], rivals.map((i) => read.rangeFor(i, hole)), samples, seededRng(17 + s.events.length));
  const pot = spot.pot * bb;
  const toCall = spot.toCall * bb;
  const required = toCall / (pot + toCall);
  const ev = equity * (pot + toCall) - toCall;
  const goes = action.type !== "fold";
  const callIsBest = ev > 0;
  const lossDollars = goes === callIsBest ? 0 : Math.abs(ev);
  const share = lossDollars / (pot + toCall);
  const near = Math.abs(ev) / (pot + toCall) < 0.04;
  const verdict: Verdict = near ? "close" : lossDollars === 0 ? "good" : share < 0.1 ? "close" : share < 0.2 || lossDollars / bb < 3 ? "mistake" : "big mistake";
  const best: Action = lossDollars === 0 ? action : callIsBest ? { type: "call" } : { type: "fold" };
  return {
    best, verdict, loss: near ? 0 : round(lossDollars / bb),
    numbers: { equity, required, options: [{ action: { type: "fold" }, ev: 0 }, { action: { type: "call" }, ev: round(ev) }] },
    ...explainAllIn({ equity, required, near }),
  };
}

// ---------------------------------------------------------------- after the flop

function gradePostflop(s: HandState, action: Action, read: TableRead, samples: number): Graded {
  const raises = candidateRaises(s);
  if (action.type === "raise" && !raises.includes(action.to)) {
    raises.push(action.to);
    raises.sort((a, b) => a - b);
  }
  // A fixed seed makes the verdict the same every time the hand is reviewed.
  const rng = seededRng(s.setup.runout.reduce((h, c) => h * 53 + c, s.players.length + s.events.length));
  const a = analyse(s, read, samples, rng, { raises });
  const same = (x: Action, y: Action) => x.type === y.type && (x.type !== "raise" || x.to === (y as { to: number }).to);
  const chosen = a.options.find((o) => same(o.action, action));
  if (!chosen) throw new Error(`"${action.type}" isn’t possible here`);
  const top = a.options.reduce((x, y) => (y.ev > x.ev ? y : x));
  const scale = a.pot + a.toCall;
  // Sizes this close can't be told apart, so name the one nearest the two thirds of the pot that the course teaches.
  const usual = (o: { action: Action }) => Math.abs(((o.action as { to: number }).to - s.currentBet) / scale - 0.65);
  let best = top.action.type !== "raise" ? top
    : a.options.filter((o) => o.action.type === "raise" && o.ev >= top.ev - 0.03 * scale).reduce((x, y) => (usual(y) < usual(x) ? y : x));
  const bb = s.setup.bigBlind;
  const hole = s.setup.holes[s.toAct];
  const board = boardOf(s);
  // Bets not yet made are the least certain part of the estimate, so missing one is never charged at more than the pot.
  const lossDollars = Math.min(Math.max(0, top.ev - chosen.ev), action.type === "check" ? a.pot : Infinity);
  const share = lossDollars / scale;
  const loss = lossDollars / bb;

  // The estimate isn't precise enough to split hairs. Calling or folding is the easiest to judge, because the price is known.
  const priced = a.toCall > 0 && action.type !== "raise" && best.action.type !== "raise";
  let verdict: Verdict;
  if (share < 0.045 || loss < 0.3) verdict = "good";
  else if (share < (priced ? 0.07 : 0.1) || loss < 0.8) verdict = "close";
  else if (share < 0.12 || (loss < 12 && (share < 0.28 || loss < 3))) verdict = "mistake";
  else verdict = "big mistake";
  let counted = verdict === "good" ? 0 : loss;

  // Four differences it can't judge firmly, so it never calls them mistakes:
  // calling instead of raising, or checking instead of betting, with a modest
  // made hand; one normal bet size against another; and folding a draw at a bad
  // price when only a bluff raise does better.
  // On a paired board everyone has that pair, so "two pair" there is really one.
  const mine = categoryOf(evaluate([...hole, ...board]));
  const boardRanks = board.map((c) => c >> 2);
  const boardPaired = new Set(boardRanks).size < board.length;
  // Likewise three of a kind, when all three are on the board.
  const boardTrips = boardRanks.some((r) => boardRanks.filter((x) => x === r).length >= 3);
  // And when four on the board share a suit, anything short of a flush is a modest hand.
  const fourSuited = [0, 1, 2, 3].some((x) => board.filter((c) => (c & 3) === x).length >= 4);
  const onePair = mine <= Category.Pair || (fourSuited && mine < Category.Flush) || (mine === Category.TwoPair && boardPaired) || (mine === Category.Trips && boardTrips);
  const middling = onePair && (fourSuited || a.made < (boardPaired ? 0.8 : 0.89));
  const normalSize = (to: number) => {
    const f = (to - s.currentBet) / (a.pot + a.toCall);
    return f >= 0.28 && f <= 1.05;
  };
  // Against good players, a play that balanced play makes regularly with this kind of hand is no mistake either.
  const split = read.traitsOf(s.toAct).skill > 0.6 ? bookFor(s)?.(hole) : null;
  const often = !split ? 0 : action.type !== "raise" ? split[action.type === "call" ? 1 : 0] : a.toCall ? split[2] : split[1] + split[2];
  if (often >= 0.6 && verdict !== "good" && best.action.type !== action.type) {
    verdict = "good";
    counted = 0;
    best = chosen;
  }
  const debatable = often >= 0.2 ||
    (action.type === "call" && best.action.type === "raise" && onePair) ||
    (action.type === "check" && best.action.type === "raise" && middling) ||
    (action.type === "raise" && best.action.type === "raise" && normalSize(action.to)) ||
    (action.type === "fold" && best.action.type === "raise" && onePair && a.equity < a.required &&
      !a.options.some((o) => o.action.type === "call" && o.ev > 0.1 * scale));
  if (debatable && verdict !== "good") {
    verdict = "close";
    counted = Math.min(counted, 0.4);
  }

  if (verdict === "good") {
    // Nearly equal alternatives of a different kind make this a close decision, not a clear one.
    const rivalsEv = a.options.filter((o) => o.action.type !== action.type).map((o) => o.ev);
    const gap = (chosen.ev - Math.max(...rivalsEv, -Infinity)) / scale;
    if (gap < 0.012) verdict = "close";
    // Keep the better play on record when it's a different one, even if it's only better by a hair.
    if (best.action.type === action.type) best = chosen;
  }
  return {
    best: best.action,
    verdict,
    loss: round(counted),
    numbers: { equity: a.equity, required: a.required, options: a.options.map((o) => ({ action: o.action, ev: round(o.ev) })) },
    ...explainPostflop({ s, action, best: best.action, verdict, debatable, often, analysis: a }),
  };
}

/** The last balanced answer, because help asks about the same spot twice in a row. */
let latest: { s: HandState; events: number; play: ReturnType<typeof balancedPlay> } | null = null;

/** Against experts on the turn and river, the standard is balanced play for this exact spot. */
function gradeBalanced(s: HandState, action: Action, read: TableRead, samples: number): Graded | null {
  if (latest?.s !== s || latest.events !== s.events.length) latest = { s, events: s.events.length, play: balancedPlay(s, read, CAREFUL) };
  const { play } = latest;
  if (!play) return null;
  const a = analyse(s, read, samples, seededRng(s.setup.runout.reduce((h, c) => h * 53 + c, s.players.length + s.events.length)), { raises: [] });
  const scale = a.pot + a.toCall;
  const to = (x: Action) => (x.type === "raise" ? x.to - s.currentBet + 1 : 1);
  // An amount between two sizes is judged as the nearer one.
  const chosen = play.choices.filter((c) => c.action.type === action.type)
    .sort((x, y) => Math.abs(Math.log(to(x.action) / to(action))) - Math.abs(Math.log(to(y.action) / to(action))))[0];
  if (!chosen) return null;
  const top = play.choices.reduce((x, y) => (y.ev > x.ev ? y : x));
  const often = (type: Action["type"]) => play.choices.reduce((sum, c) => sum + (c.action.type === type ? c.share : 0), 0);
  const gap = Math.max(0, top.ev - chosen.ev);
  const loss = gap / s.setup.bigBlind;
  const share = gap / scale;
  const mixed = often(action.type) >= 0.1;
  const verdict: Verdict = often(action.type) >= 0.5 || (mixed && share < 0.02) ? "good" : share < 0.04 || loss < 0.5 ? "close" : loss < 12 && (share < 0.28 || loss < 3) ? "mistake" : "big mistake";
  return {
    best: verdict === "good" ? action : top.action, verdict, loss: verdict === "good" ? 0 : round(loss),
    numbers: { equity: a.equity, required: a.required, options: play.choices.map((c) => ({ action: c.action, ev: round(c.ev) })) },
    ...explainBalanced({ s, action, verdict, often, gap, analysis: a }),
  };
}

const round = (x: number) => Math.round(x * 100) / 100;

export type { Analysis };
