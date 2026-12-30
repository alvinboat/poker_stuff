import type { HandClass } from "@/engine/ranges";
import { positionOf, type HandState, type Position } from "@/engine/table";
import {
  OPEN, OPENING_SEATS, VS_COLD_THREE_BET, VS_FOUR_BET, VS_LIMP, VS_RAISE, VS_THREE_BET, groupOf, type Response,
} from "./charts";
import { HAND_PERCENTILE } from "./hands";

export type SpotKind = "open" | "limped" | "raised" | "threeBet" | "coldThreeBet" | "fourBet";

/** The public facts that decide which starting-hand chart applies. */
export interface PreflopSpot {
  kind: SpotKind;
  position: Position;
  limpers: number;
  /** Players who have called the latest raise. */
  callers: number;
  /** Where the latest raise came from. */
  raiser: Position | null;
  /** Everything below is in big blinds. */
  toCall: number;
  currentBet: number;
  pot: number;
  stack: number;
  canCheck: boolean;
  /** Whether this player acts after the raiser on later streets. */
  inPosition: boolean;
}

/** Describes the decision facing `seat`, using only actions before it. */
export function preflopSpot(s: HandState, seat: number): PreflopSpot {
  const n = s.players.length;
  const pos = (i: number) => positionOf(i, s.setup.button, n);
  let raises = 0;
  let limpers = 0;
  let callers = 0;
  let raiser = -1;
  let iRaised = false;
  for (const e of s.events) {
    if (e.type !== "action" || e.street !== 0) continue;
    if (e.action === "raise" || e.action === "bet") {
      raises++;
      raiser = e.seat;
      callers = 0;
      if (e.seat === seat) iRaised = true;
    } else if (e.action === "call") {
      if (raises === 0) {
        if (e.seat !== seat) limpers++;
      } else callers++;
    }
  }
  const bb = s.setup.bigBlind;
  const p = s.players[seat];
  const order = (i: number) => (i - s.setup.button - 1 + n) % n;
  const kind: SpotKind =
    raises === 0 ? (limpers ? "limped" : "open")
    : raises === 1 ? "raised"
    : raises === 2 ? (iRaised ? "threeBet" : "coldThreeBet")
    : "fourBet";
  const toCall = Math.min(s.currentBet - p.bet, p.stack);
  return {
    kind,
    position: pos(seat),
    limpers,
    callers,
    raiser: raiser >= 0 ? pos(raiser) : null,
    toCall: toCall / bb,
    currentBet: s.currentBet / bb,
    pot: s.players.reduce((a, q) => a + q.committed, 0) / bb,
    stack: p.stack / bb,
    canCheck: toCall <= 0,
    inPosition: raiser >= 0 && order(seat) > order(raiser),
  };
}

const NONE: ReadonlySet<HandClass> = new Set();

/** The chart for a spot. */
export function chartFor(spot: PreflopSpot): Response {
  const blind = spot.position === "SB" || spot.position === "BB" ? spot.position : null;
  switch (spot.kind) {
    case "open": return { raise: OPEN[spot.position], call: NONE };
    case "limped": return VS_LIMP[blind ?? groupOf(spot.position)];
    case "raised": return VS_RAISE[blind ?? "seat"][groupOf(spot.raiser!)];
    case "threeBet": return VS_THREE_BET[groupOf(spot.position)];
    case "coldThreeBet": return VS_COLD_THREE_BET;
    case "fourBet": return VS_FOUR_BET;
  }
}

/** Charts for the same decision ordered from tightest to loosest, and where this spot sits. */
export function chartLadder(spot: PreflopSpot): { ladder: Response[]; index: number } {
  const blind = spot.position === "SB" || spot.position === "BB" ? spot.position : null;
  const groups = ["early", "middle", "late"] as const;
  switch (spot.kind) {
    case "open": {
      const seats = OPENING_SEATS.filter((p) => p !== "SB");
      if (blind === "SB") return { ladder: [OPEN.CO, OPEN.SB, OPEN.BTN].map((raise) => ({ raise, call: NONE })), index: 1 };
      return { ladder: seats.map((p) => ({ raise: OPEN[p], call: NONE })), index: (seats as Position[]).indexOf(spot.position) };
    }
    case "limped":
      if (blind) return { ladder: [VS_LIMP[blind]], index: 0 };
      return { ladder: groups.map((g) => VS_LIMP[g]), index: groups.indexOf(groupOf(spot.position)) };
    case "raised": return { ladder: groups.map((g) => VS_RAISE[blind ?? "seat"][g]), index: groups.indexOf(groupOf(spot.raiser!)) };
    case "threeBet": return { ladder: groups.map((g) => VS_THREE_BET[g]), index: groups.indexOf(groupOf(spot.position)) };
    default: return { ladder: [chartFor(spot)], index: 0 };
  }
}

/** A sensible raise, as a total in big blinds. */
export function standardRaise(spot: PreflopSpot): number {
  const outOfPosition = spot.position === "SB" || spot.position === "BB";
  switch (spot.kind) {
    case "open": return 3;
    case "limped": return (outOfPosition ? 5 : 4) + spot.limpers;
    case "raised": return spot.currentBet * ((spot.inPosition ? 3 : 4) + spot.callers * 0.8);
    default: return spot.currentBet * (spot.inPosition ? 2.2 : 2.5);
  }
}

/** The habits that shape a player's choices. All run from 0 to 1 unless noted. */
export interface Traits {
  /** How closely the player follows sound strategy. */
  skill: number;
  /** Share of starting hands the player would like to play. */
  looseness: number;
  /** Preference for betting and raising over checking and calling. */
  aggression: number;
  /** Willingness to bet with nothing. */
  bluff: number;
  /** Reluctance to fold. */
  stickiness: number;
}

export interface Policy {
  fold: number;
  call: number;
  raise: number;
}

const logistic = (x: number) => 1 / (1 + Math.exp(-x));

/**
 * How often a player with these habits folds, calls (or checks) and raises with
 * a hand. Opponents pick from these odds, and the app uses the same odds in
 * reverse to estimate what a player holds.
 */
export function preflopPolicy(hand: HandClass, spot: PreflopSpot, t: Traits): Policy {
  const solid = chartPolicy(hand, spot);
  const habit = habitPolicy(hand, spot, t);
  const d = t.skill;
  const mix = {
    fold: d * solid.fold + (1 - d) * habit.fold,
    call: d * solid.call + (1 - d) * habit.call,
    raise: d * solid.raise + (1 - d) * habit.raise,
  };
  if (spot.canCheck) {
    mix.call += mix.fold;
    mix.fold = 0;
  }
  return mix;
}

/** Sound play: the chart, mixed near its edges. */
function chartPolicy(hand: HandClass, spot: PreflopSpot): Policy {
  const { ladder, index } = chartLadder(spot);
  const chart = ladder[index];
  // Oversized raises shrink the range that can continue.
  const tooBig = spot.kind === "raised" && spot.currentBet > 7;
  if (chart.raise.has(hand)) {
    const edge = index > 0 && !ladder[index - 1].raise.has(hand);
    if (edge) return spot.kind === "open" ? { fold: 0.2, call: 0, raise: 0.8 } : { fold: 0.1, call: 0.4, raise: 0.5 };
    return { fold: 0, call: 0.05, raise: 0.95 };
  }
  if (chart.call.has(hand)) {
    if (tooBig && HAND_PERCENTILE[hand] > 0.08) return { fold: 0.75, call: 0.25, raise: 0 };
    return { fold: 0.08, call: 0.87, raise: 0.05 };
  }
  const next = ladder[index + 1];
  if (next?.raise.has(hand) && spot.kind === "open") return { fold: 0.85, call: 0, raise: 0.15 };
  return { fold: 0.98, call: 0.01, raise: 0.01 };
}

/** Unschooled play: "is this hand pretty enough?", with little regard for seat or price. */
function habitPolicy(hand: HandClass, spot: PreflopSpot, t: Traits): Policy {
  let p = HAND_PERCENTILE[hand];
  // Weak players overrate any ace and anything suited.
  if (hand[0] === "A" && p > 0.3) p -= 0.12;
  if (hand[2] === "s" && p > 0.2) p -= 0.08;

  const scare = { open: 1, limped: 1.05, raised: 0.62, threeBet: 0.4, coldThreeBet: 0.14, fourBet: 0.09 }[spot.kind];
  const sizeScare = spot.kind === "raised" ? Math.min(1.15, Math.pow(4 / Math.max(2, spot.currentBet), 0.45)) : 1;
  const invested = spot.position === "BB" ? 1.35 : spot.position === "SB" ? 1.1 : 1;
  const playTo = Math.min(0.97, t.looseness * scare * sizeScare * invested * (0.75 + 0.5 * t.stickiness));
  const raiseTo =
    playTo * { open: 0.75, limped: 0.45, raised: 0.22, threeBet: 0.2, coldThreeBet: 0.35, fourBet: 0.4 }[spot.kind] *
    Math.pow(t.aggression, 1.1) * 1.5;

  const plays = logistic((playTo - p) / 0.045);
  const raises = Math.min(plays, logistic((raiseTo - p) / 0.02) * (0.35 + 0.65 * t.aggression) + 0.05 * t.bluff * plays);
  return { fold: 1 - plays, call: plays - raises, raise: raises };
}
