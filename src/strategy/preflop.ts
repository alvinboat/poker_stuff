import type { HandClass } from "@/engine/ranges";
import { positionOf, type HandState, type Position } from "@/engine/table";
import {
  OPEN, OPENING_SEATS, VS_COLD_THREE_BET, VS_FOUR_BET, VS_MANY_RAISES, VS_LIMP, VS_RAISE, VS_THREE_BET, groupOf, type Response,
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
  /** What both sides would still have left after a call: the most that can be won later. */
  behind: number;
  canCheck: boolean;
  /** Whether this player acts after the raiser on later streets. */
  inPosition: boolean;
  /** True when this player re-raised, and the first raiser has now raised again. */
  raisedBack?: boolean;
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
  const raisers: number[] = [];
  for (const e of s.events) {
    if (e.type !== "action" || e.street !== 0) continue;
    if (e.action === "raise" || e.action === "bet") {
      raises++;
      raiser = e.seat;
      raisers.push(e.seat);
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
  // Money that can still go in later, against whoever has shown interest (or anyone, if nobody has).
  const live = s.players.filter((q, i) => i !== seat && !q.folded);
  const keen = live.filter((q) => q.bet > bb);
  const theirs = Math.max(0, ...(keen.length ? keen : live).map((q) => q.stack - Math.max(0, s.currentBet - q.bet)));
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
    behind: Math.min(p.stack - Math.max(0, toCall), theirs) / bb,
    canCheck: toCall <= 0,
    inPosition: raiser >= 0 && order(seat) > order(raiser),
    raisedBack: raises === 3 && raisers[1] === seat && raisers[0] === raiser,
  };
}

const NONE: ReadonlySet<HandClass> = new Set();

/** The chart for a spot. */
export function chartFor(spot: Pick<PreflopSpot, "kind" | "position" | "raiser" | "raisedBack">): Response {
  const blind = spot.position === "SB" || spot.position === "BB" ? spot.position : null;
  switch (spot.kind) {
    case "open": return { raise: OPEN[spot.position], call: NONE };
    case "limped": return VS_LIMP[blind ?? groupOf(spot.position)];
    case "raised": return VS_RAISE[blind ?? "seat"][groupOf(spot.raiser!)];
    case "threeBet": return VS_THREE_BET[groupOf(spot.position)];
    case "coldThreeBet": return VS_COLD_THREE_BET;
    case "fourBet": return spot.raisedBack ? VS_FOUR_BET[groupOf(spot.raiser!)] : VS_MANY_RAISES;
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
    default:
      if (spot.raisedBack) return { ladder: groups.map((g) => VS_FOUR_BET[g]), index: groups.indexOf(groupOf(spot.raiser!)) };
      return { ladder: [chartFor(spot)], index: 0 };
  }
}

export type Play = "fold" | "call" | "raise";

const RANK = "23456789TJQKA";
const isPair = (h: HandClass) => h.length === 2;
/** Hands that rarely win unimproved: small and medium pairs, and connected suited cards. */
export function isSpeculative(h: HandClass): boolean {
  if (isPair(h)) return RANK.indexOf(h[0]) <= 7;
  return h[2] === "s" && RANK.indexOf(h[0]) <= 9;
}
const BIG_RAISE_CALLS = new Set(["JJ", "TT", "AQs"]);

/** What it costs to call, as a share of the pot afterwards. */
const priceOf = (spot: PreflopSpot) => spot.toCall / (spot.pot + spot.toCall);

/** Whether this hand was good enough for the money its owner already put in, before someone raised again by next to nothing. */
function wasPlaying(hand: HandClass, spot: PreflopSpot): boolean {
  const { raise, call } = VS_RAISE[spot.position === "SB" || spot.position === "BB" ? spot.position : "seat"].late;
  switch (spot.kind) {
    case "threeBet": return OPEN[spot.position].has(hand);
    case "coldThreeBet": return spot.currentBet - spot.toCall > 1 && (raise.has(hand) || call.has(hand));
    case "fourBet": return raise.has(hand);
    default: return false;
  }
}

/**
 * The sound play before the flop ("call" means check when that's free): the
 * chart, adjusted for the size of the raise, how much is left to win and how
 * many players are already in.
 */
export function soundPlay(hand: HandClass, spot: PreflopSpot, shift = 0): Play {
  const { ladder, index } = chartLadder(spot);
  const at = index + shift;
  const chart = ladder[at];
  if (!chart) return "fold";
  const passive: Play = spot.canCheck ? "call" : "fold";

  if (spot.kind !== "raised") {
    if (chart.raise.has(hand)) return "raise";
    // After a raise of the smallest size, folding would give up far too much for what a call costs.
    if (!chart.call.has(hand)) return priceOf(spot) < 0.25 && wasPlaying(hand, spot) ? "call" : passive;
    return spot.kind === "threeBet" && isPair(hand) && isSpeculative(hand) && spot.behind < 6 * spot.toCall ? "fold" : "call";
  }

  const size = spot.currentBet;
  // A bigger raise means a stronger hand, so answer it like a raise from an earlier seat.
  const strict = size > 5 && at > 0 ? ladder[at - 1] : chart;
  if (strict.raise.has(hand)) return "raise";
  if (size > 8) return BIG_RAISE_CALLS.has(hand) || chart.raise.has(hand) ? "call" : "fold";
  const deep = spot.behind >= (spot.callers >= 2 ? 12 : isPair(hand) ? 15 : 20) * spot.toCall;
  if (isSpeculative(hand)) {
    if (!deep) return "fold";
    // With several callers, hands that can make something big get a good price.
    const connected = !isPair(hand) && RANK.indexOf(hand[0]) - RANK.indexOf(hand[1]) <= 2 && RANK.indexOf(hand[1]) >= 2;
    if (spot.callers >= 2 && (isPair(hand) || connected) && size <= 6) return "call";
  }
  if (strict.call.has(hand) || chart.raise.has(hand)) return "call";
  // In the big blind with a crowd in for a small raise, the price is too good to pass up.
  const price = priceOf(spot);
  if (spot.position === "BB" && price < (size < 2.5 ? 0.25 : 0.13) && HAND_PERCENTILE[hand] < 0.6) return "call";
  return "fold";
}

/** Under the gun, the hijack and the button. */
const SHOWN = [0, 4, 6];

/** True when the neighbouring seat's chart would make this play, so the hand is borderline. */
export const isBorderline = (hand: HandClass, spot: PreflopSpot, played: Play) => {
  const { ladder, index } = chartLadder(spot);
  const p = HAND_PERCENTILE[hand];
  // The weakest hands in the tightest seat could just as well be folded.
  if (spot.kind === "open" && index === 0 && played === "fold" && p > 0.065) return true;
  // Half a bet into a crowd: reasonable people complete with a lot of hands, or don't.
  if (spot.kind === "limped" && spot.position === "SB" && spot.limpers >= 3 && played !== "raise" && p > 0.1 && p < 0.6) return true;
  if (spot.kind === "raised" && spot.position === "BB" && spot.toCall / (spot.pot + spot.toCall) < 0.1 && played === "call") return true;
  // The course shows the charts for three seats. Between two of them, a hand they disagree on could go either way.
  if (spot.kind === "open" && spot.position !== "SB" && !SHOWN.includes(index)) {
    const [low, high] = index < SHOWN[1] ? [SHOWN[0], SHOWN[1]] : [SHOWN[1], SHOWN[2]];
    if (played !== "call" && ladder[low].raise.has(hand) !== ladder[high].raise.has(hand)) return true;
  }
  // After a re-raise, queens and AK can call or raise again. Against someone who only re-raises monsters, folding the looser hands is right.
  if (spot.kind === "threeBet") {
    if (/^(QQ|AK)/.test(hand)) return played !== "fold";
    if (played === "fold" && !/^(KK|AA|JJ|TT)/.test(hand)) return true;
  }
  return [-1, 1].some((d) => ladder[index + d] && soundPlay(hand, spot, d) === played);
};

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
  /** Works out balanced play on the turn and river instead of trusting a feel for it. */
  balanced?: boolean;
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
 * reverse to estimate what a player holds. `wild` is how many more hands than usual
 * the last raiser is known to play, as a share of all hands.
 */
export function preflopPolicy(hand: HandClass, spot: PreflopSpot, t: Traits, wild = 0): Policy {
  const solid = chartPolicy(hand, spot, wild);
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

/** Sound play, mixed near the edges of the charts. */
function chartPolicy(hand: HandClass, spot: PreflopSpot, wild: number): Policy {
  // Against an all-in there is nothing to play for later, only the price.
  const price = priceOf(spot);
  if (!spot.canCheck && spot.kind !== "open" && spot.kind !== "limped" && spot.behind < spot.toCall * 0.3) {
    const upTo = { raised: 0.09, threeBet: 0.05, coldThreeBet: 0.03, fourBet: 0.025 }[spot.kind] + Math.max(0, 0.4 - price) * 0.9 + 0.3 * wild;
    const plays = logistic((upTo - HAND_PERCENTILE[hand]) / 0.012);
    return { fold: 1 - plays, call: plays * 0.8, raise: plays * 0.2 };
  }
  const play = soundPlay(hand, spot);
  if (play === "raise") {
    if (isBorderline(hand, spot, "fold") && spot.kind === "open") return { fold: 0.2, call: 0, raise: 0.8 };
    if (isBorderline(hand, spot, "call")) return { fold: 0.05, call: 0.4, raise: 0.55 };
    return { fold: 0, call: 0.05, raise: 0.95 };
  }
  if (play === "call") return { fold: 0.08, call: 0.87, raise: 0.05 };
  if (spot.kind === "open" && isBorderline(hand, spot, "raise")) return { fold: 0.85, call: 0, raise: 0.15 };
  // Someone who raises far too often is fought with more hands than the charts allow.
  const fights = { open: 0, limped: 0, raised: 0.12, threeBet: 0.14, coldThreeBet: 0.03, fourBet: 0.05 }[spot.kind];
  if (fights && wild > 0.05 && HAND_PERCENTILE[hand] < fights + 0.6 * wild) return { fold: 0.15, call: 0.55, raise: 0.3 };
  return { fold: 0.985, call: 0.01, raise: spot.kind === "open" ? 0.005 : 0.001 };
}

/** Unschooled play: "is this hand pretty enough?", with little regard for seat or price. */
function habitPolicy(hand: HandClass, spot: PreflopSpot, t: Traits): Policy {
  let p = HAND_PERCENTILE[hand];
  // Weak players overrate any ace and anything suited.
  if (hand[0] === "A" && p > 0.3) p -= 0.12;
  if (hand[2] === "s" && p > 0.2) p -= 0.08;

  const scare = { open: 1, limped: 1.05, raised: 0.62, threeBet: 0.4, coldThreeBet: 0.14, fourBet: 0.09 }[spot.kind];
  const sizeScare = spot.kind === "raised" ? Math.min(1.15, Math.pow(4 / Math.max(2, spot.currentBet), 0.45))
    : spot.kind !== "open" && spot.kind !== "limped" ? Math.max(0.7, Math.min(1.8, 0.33 / Math.max(0.1, priceOf(spot)))) : 1;
  const invested = spot.position === "BB" ? 1.35 : spot.position === "SB" ? 1.1 : 1;
  const playTo = Math.min(0.97, t.looseness * scare * sizeScare * invested * (0.75 + 0.5 * t.stickiness));
  const raiseTo =
    playTo * { open: 0.75, limped: 0.45, raised: 0.22, threeBet: 0.2, coldThreeBet: 0.35, fourBet: 0.4 }[spot.kind] *
    Math.pow(t.aggression, 1.1) * 1.5;

  const plays = logistic((playTo - p) / 0.045);
  const raises = Math.min(plays, logistic((raiseTo - p) / 0.02) * (0.35 + 0.65 * t.aggression) + 0.05 * t.bluff * plays);
  return { fold: 1 - plays, call: plays - raises, raise: raises };
}
