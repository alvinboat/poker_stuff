import { handClass } from "@/engine/ranges";
import { seededRng } from "@/engine/rng";
import { act, boardOf, legalActions, startHand, type Action, type HandRecord, type HandState, type Street } from "@/engine/table";
import type { Card } from "@/engine/cards";
import { analyse, candidateRaises, type Analysis } from "@/strategy/ev";
import { HAND_PERCENTILE } from "@/strategy/hands";
import { chartFor, chartLadder, preflopSpot, standardRaise, type PreflopSpot, type Traits } from "@/strategy/preflop";
import { TableRead } from "@/strategy/read";
import { explainPostflop, explainPreflop, type Lesson } from "./explain";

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
  /** Value given up, in big blinds. */
  loss: number;
  why: string;
  lesson: Lesson;
  /** Numbers behind the verdict. Preflop decisions have a chart instead. */
  numbers: { equity: number; required: number; options: { action: Action; ev: number }[] } | null;
}

export const SAMPLES = 1500;

/** Grades every decision one seat made in a finished hand, using only what that player could know. */
export function gradeHand(record: HandRecord, seat: number, typical: Traits, samples = SAMPLES): Decision[] {
  const s = startHand(record.setup);
  const read = new TableRead(record.setup.stacks.map(() => typical));
  const out: Decision[] = [];
  record.actions.forEach((action, step) => {
    if (s.toAct === seat) out.push(gradeDecision(s, action, read, step, samples));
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
    ? { ...base, ...gradePreflop(s, action) }
    : { ...base, ...gradePostflop(s, action, read, samples) };
}

type Graded = Pick<Decision, "best" | "verdict" | "loss" | "why" | "lesson" | "numbers">;

// ---------------------------------------------------------------- before the flop

const kindOf = (a: Action): "fold" | "call" | "raise" => (a.type === "check" ? "call" : a.type);

/** What the chart says, with "call" meaning check when checking is free. */
export function chartAnswer(hand: string, spot: PreflopSpot): "fold" | "call" | "raise" {
  const chart = chartFor(spot);
  if (chart.raise.has(hand)) return "raise";
  if (spot.canCheck) return "call";
  // A tiny price in the big blind (a minimum raise) is worth calling with any chart hand.
  return chart.call.has(hand) ? "call" : "fold";
}

/** True when a neighbouring seat's chart would accept the play, so the hand is borderline. */
export function isBorderline(hand: string, spot: PreflopSpot, played: "fold" | "call" | "raise"): boolean {
  const { ladder, index } = chartLadder(spot);
  return [ladder[index - 1], ladder[index + 1]].some((c) => {
    if (!c) return false;
    const says = c.raise.has(hand) ? "raise" : c.call.has(hand) ? "call" : "fold";
    return says === played;
  });
}

function gradePreflop(s: HandState, action: Action): Graded {
  const seat = s.toAct;
  const spot = preflopSpot(s, seat);
  const hand = handClass(...s.setup.holes[seat]);
  const answer = chartAnswer(hand, spot);
  const played = kindOf(action);
  const legal = legalActions(s);
  const bb = s.setup.bigBlind;
  const suggested = Math.round(standardRaise(spot) * bb);
  const raiseTo = suggested > legal.maxTo * 0.45 ? legal.maxTo : Math.max(legal.minTo, Math.min(legal.maxTo, suggested));

  let best: Action =
    answer === "raise" && legal.canRaise ? { type: "raise", to: raiseTo }
    : answer === "fold" ? { type: "fold" }
    : { type: legal.canCheck ? "check" : "call" };

  // Short stacks: when a call is nearly all-in for a good price, the chart doesn't fit.
  const cheapAllIn = !spot.canCheck && spot.toCall / (spot.pot + spot.toCall) < 0.2;
  const p = HAND_PERCENTILE[hand];
  const chart = chartFor(spot);
  let widest = 0;
  for (const h of [...chart.raise, ...chart.call]) widest = Math.max(widest, HAND_PERCENTILE[h]);
  const depth = Math.max(0, Math.min(1, (widest - p) / Math.max(0.02, widest)));

  let loss = 0;
  if (played === answer || (answer === "raise" && !legal.canRaise && played === "call")) {
    if (action.type === "raise") {
      // Size matters a little: far too small invites everyone, far too big only gets called by better hands.
      const ratio = action.to / Math.max(1, suggested);
      if (action.to < legal.maxTo && ratio < 0.7) loss = 0.25;
      else if (ratio > 2.2 && spot.stack > 40) loss = Math.min(2.5, 0.35 * (ratio - 1.4));
    }
  } else if (isBorderline(hand, spot, played)) {
    loss = 0.12;
  } else if (answer === "raise" && played === "call") {
    // Limping or just calling with a raising hand: wins less with the best hands.
    loss = 0.25 + 1.4 * depth ** 4;
  } else if (played === "fold") {
    loss = (answer === "raise" ? 0.2 : 0.15) + 4.5 * depth ** 4 * (spot.canCheck ? 1.5 : 1);
  } else {
    // Playing a hand the chart folds costs more the worse the hand and the bigger the price.
    const reach = Math.max(0, p - widest) / Math.max(0.1, 1 - widest);
    const price = played === "raise" ? Math.max(3, spot.currentBet * 1.2) : spot.toCall;
    loss = Math.min(8, (0.14 + 0.4 * reach) * Math.max(1, price) ** 0.85);
    if (played === "call" && cheapAllIn) loss *= 0.35;
    if (played === "raise" && answer === "call") loss = Math.min(loss, 0.3 + spot.currentBet * 0.1);
  }

  const verdict: Verdict = loss < 0.05 ? "good" : loss < 0.2 ? "close" : loss < 1 ? "mistake" : "big mistake";
  // A borderline hand played the chart's way is still simply good.
  if (verdict === "good") best = action;
  return { best, verdict, loss: round(loss), numbers: null, ...explainPreflop({ hand, spot, answer, action, verdict, bb, suggested }) };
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
  const chosen = a.options.find((o) => same(o.action, action))!;
  let best = a.options.reduce((x, y) => (y.ev > x.ev ? y : x));
  const bb = s.setup.bigBlind;
  const scale = a.pot + a.toCall;
  const lossDollars = Math.max(0, best.ev - chosen.ev);
  const share = lossDollars / scale;
  const loss = lossDollars / bb;

  // The estimate isn't precise enough to split hairs.
  let verdict: Verdict;
  if (share < 0.045 || loss < 0.3) verdict = "good";
  else if (share < 0.1 || loss < 0.8) verdict = "close";
  else if (share < 0.28 || loss < 3) verdict = "mistake";
  else verdict = "big mistake";

  if (verdict === "good") {
    // Nearly equal alternatives of a different kind make this a close decision, not a clear one.
    const rivalsEv = a.options.filter((o) => o.action.type !== action.type).map((o) => o.ev);
    const gap = (chosen.ev - Math.max(...rivalsEv, -Infinity)) / scale;
    if (gap < 0.025) verdict = "close";
    best = chosen;
  }
  const counted = verdict === "good" || (verdict === "close" && best === chosen) ? 0 : loss;
  return {
    best: best.action,
    verdict,
    loss: round(counted),
    numbers: { equity: a.equity, required: a.required, options: a.options.map((o) => ({ action: o.action, ev: round(o.ev) })) },
    ...explainPostflop({ s, action, best: best.action, verdict, analysis: a }),
  };
}

const round = (x: number) => Math.round(x * 100) / 100;

export type { Analysis };
