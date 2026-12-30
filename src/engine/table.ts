import type { Card } from "./cards";
import { shuffledDeck } from "./cards";
import { evaluate } from "./evaluate";
import type { Rng } from "./rng";

export type Street = 0 | 1 | 2 | 3;
export const STREET_NAMES = ["Preflop", "Flop", "Turn", "River"] as const;
const BOARD_SIZE = [0, 3, 4, 5] as const;

export interface Rake {
  /** Share of the pot, e.g. 0.1. */
  percent: number;
  /** Most the house takes from one pot, in dollars. */
  cap: number;
}

/** Everything needed to replay a hand exactly, apart from the actions. */
export interface HandSetup {
  /** Starting stacks in whole dollars, in seat order. */
  stacks: number[];
  button: number;
  smallBlind: number;
  bigBlind: number;
  rake: Rake | null;
  holes: [Card, Card][];
  /** The five board cards that will come if the hand gets that far. */
  runout: Card[];
}

export type Action =
  | { type: "fold" }
  | { type: "check" }
  | { type: "call" }
  /** Bet or raise so this player's total for the street is `to`. */
  | { type: "raise"; to: number };

export type HandEvent =
  | { type: "blind"; seat: number; amount: number }
  | {
      type: "action";
      seat: number;
      street: Street;
      action: "fold" | "check" | "call" | "bet" | "raise";
      /** Chips added by this action. */
      amount: number;
      /** The player's total for the street afterwards. */
      to: number;
      allIn: boolean;
    }
  | { type: "street"; street: Street; cards: Card[] }
  | { type: "refund"; seat: number; amount: number }
  | { type: "show"; seat: number }
  | { type: "win"; seat: number; amount: number };

export interface PlayerState {
  stack: number;
  /** Chips put in on this street. */
  bet: number;
  /** Chips put in during the whole hand. */
  committed: number;
  folded: boolean;
  allIn: boolean;
  needsToAct: boolean;
  /** The bet level this player last acted at, or -1. Decides if a short all-in reopened the betting. */
  actedAt: number;
}

export interface HandState {
  setup: HandSetup;
  street: Street;
  players: PlayerState[];
  /** Seat to act, or -1 when the hand is over. */
  toAct: number;
  currentBet: number;
  /** Size of the last full bet or raise: the minimum legal raise. */
  lastRaise: number;
  events: HandEvent[];
  done: boolean;
  /** Net result per seat, set when done. */
  net: number[];
  rakeTaken: number;
  showdown: boolean;
}

export interface LegalActions {
  canCheck: boolean;
  /** Chips needed to call (capped by the stack); 0 when checking is free. */
  callAmount: number;
  canRaise: boolean;
  /** Smallest and largest legal total for the street. */
  minTo: number;
  maxTo: number;
}

export function dealHand(rng: Rng, opts: Omit<HandSetup, "holes" | "runout">): HandSetup {
  const deck = shuffledDeck(rng);
  const holes = opts.stacks.map((): [Card, Card] => [deck.pop()!, deck.pop()!]);
  return { ...opts, stacks: [...opts.stacks], holes, runout: deck.slice(0, 5) };
}

export function startHand(setup: HandSetup): HandState {
  const n = setup.stacks.length;
  if (n < 2) throw new Error("A hand needs at least two players");
  if (setup.stacks.some((s) => s <= 0 || !Number.isInteger(s))) throw new Error("Stacks must be whole dollars above zero");
  const s: HandState = {
    setup,
    street: 0,
    players: setup.stacks.map((stack) => ({
      stack, bet: 0, committed: 0, folded: false, allIn: false, needsToAct: true, actedAt: -1,
    })),
    toAct: -1,
    currentBet: setup.bigBlind,
    lastRaise: setup.bigBlind,
    events: [],
    done: false,
    net: [],
    rakeTaken: 0,
    showdown: false,
  };
  // Heads-up, the button posts the small blind and acts first before the flop.
  const sb = n === 2 ? setup.button : (setup.button + 1) % n;
  const bb = (sb + 1) % n;
  for (const [seat, blind] of [[sb, setup.smallBlind], [bb, setup.bigBlind]]) {
    const amount = Math.min(blind, s.players[seat].stack);
    putIn(s, seat, amount);
    s.events.push({ type: "blind", seat, amount });
  }
  advance(s, bb);
  return s;
}

function putIn(s: HandState, seat: number, amount: number) {
  const p = s.players[seat];
  p.stack -= amount;
  p.bet += amount;
  p.committed += amount;
  if (p.stack === 0) p.allIn = true;
}

export const boardOf = (s: HandState): Card[] => s.setup.runout.slice(0, BOARD_SIZE[s.street]);
export const potOf = (s: HandState) => s.players.reduce((sum, p) => sum + p.committed, 0);
export const liveSeats = (s: HandState) => s.players.flatMap((p, i) => (p.folded ? [] : [i]));

export function legalActions(s: HandState): LegalActions {
  const p = s.players[s.toAct];
  if (!p) throw new Error("Nobody is due to act");
  const owed = s.currentBet - p.bet;
  const maxTo = p.bet + p.stack;
  const fullRaiseTo = s.currentBet + s.lastRaise;
  // After acting, a player may raise again only if the bet has grown by at least a full raise.
  const reopened = p.actedAt < 0 || s.currentBet - p.actedAt >= s.lastRaise;
  const someoneCanRespond = s.players.some((q, i) => i !== s.toAct && !q.folded && !q.allIn);
  const canRaise = maxTo > s.currentBet && reopened && someoneCanRespond;
  return {
    canCheck: owed <= 0,
    callAmount: Math.max(0, Math.min(owed, p.stack)),
    canRaise,
    minTo: Math.min(fullRaiseTo, maxTo),
    maxTo,
  };
}

/** Applies the action for the player due to act, changing `s` in place. */
export function act(s: HandState, action: Action): void {
  if (s.done) throw new Error("The hand is over");
  const seat = s.toAct;
  const p = s.players[seat];
  const legal = legalActions(s);
  let name: "fold" | "check" | "call" | "bet" | "raise";
  let amount = 0;

  switch (action.type) {
    case "fold":
      p.folded = true;
      name = "fold";
      break;
    case "check":
      if (!legal.canCheck) throw new Error("Can't check: there is a bet to call");
      name = "check";
      break;
    case "call":
      if (legal.canCheck) throw new Error("There is nothing to call");
      amount = legal.callAmount;
      putIn(s, seat, amount);
      name = "call";
      break;
    case "raise": {
      const { to } = action;
      if (!legal.canRaise) throw new Error("Raising isn't allowed here");
      if (!Number.isInteger(to) || to < legal.minTo || to > legal.maxTo) {
        throw new Error(`A raise must be to between ${legal.minTo} and ${legal.maxTo}, not ${to}`);
      }
      name = s.currentBet === 0 ? "bet" : "raise";
      amount = to - p.bet;
      const increase = to - s.currentBet;
      putIn(s, seat, amount);
      if (increase >= s.lastRaise) s.lastRaise = increase;
      s.currentBet = to;
      for (const q of s.players) if (q !== p && !q.folded && !q.allIn) q.needsToAct = true;
    }
  }
  p.needsToAct = false;
  p.actedAt = s.currentBet;
  s.events.push({ type: "action", seat, street: s.street, action: name, amount, to: p.bet, allIn: p.allIn });
  advance(s, seat);
}

/** Finds the next player to act after `from`, or deals the next street, or ends the hand. */
function advance(s: HandState, from: number): void {
  const n = s.players.length;
  if (liveSeats(s).length === 1) return finish(s);

  let last = from;
  for (;;) {
    const able = s.players.filter((p) => !p.folded && !p.allIn);
    for (let i = 1; i <= n; i++) {
      const seat = (last + i) % n;
      const p = s.players[seat];
      if (p.folded || p.allIn || !p.needsToAct) continue;
      // A lone player with chips has nobody left to bet against.
      if (able.length === 1 && p.bet >= highestOtherBet(s, seat)) continue;
      s.toAct = seat;
      return;
    }
    refundUncalled(s);
    if (s.street === 3) return finish(s);
    s.street = (s.street + 1) as Street;
    s.events.push({
      type: "street",
      street: s.street,
      cards: s.setup.runout.slice(BOARD_SIZE[s.street - 1], BOARD_SIZE[s.street]),
    });
    s.currentBet = 0;
    s.lastRaise = s.setup.bigBlind;
    for (const p of s.players) {
      p.bet = 0;
      p.actedAt = -1;
      p.needsToAct = !p.folded && !p.allIn;
    }
    last = s.setup.button;
  }
}

const highestOtherBet = (s: HandState, seat: number) =>
  Math.max(...s.players.map((p, i) => (i === seat ? 0 : p.bet)));

/** Returns the part of a bet that nobody matched. */
function refundUncalled(s: HandState) {
  const sorted = s.players.map((p) => p.committed).sort((a, b) => b - a);
  const extra = sorted[0] - sorted[1];
  if (extra <= 0) return;
  const seat = s.players.findIndex((p) => p.committed === sorted[0]);
  const p = s.players[seat];
  p.committed -= extra;
  p.bet -= Math.min(extra, p.bet);
  p.stack += extra;
  p.allIn = false;
  s.events.push({ type: "refund", seat, amount: extra });
}

export interface Pot {
  amount: number;
  eligible: number[];
}

/** Splits the chips into a main pot and side pots. */
export function sidePots(players: readonly Pick<PlayerState, "committed" | "folded">[]): Pot[] {
  const levels = [...new Set(players.filter((p) => !p.folded).map((p) => p.committed))].sort((a, b) => a - b);
  const pots: Pot[] = [];
  let floor = 0;
  levels.forEach((level, i) => {
    // The top pot also collects anything folded players put in beyond that level.
    const ceiling = i === levels.length - 1 ? Infinity : level;
    const amount = players.reduce(
      (sum, p) => sum + Math.max(0, Math.min(p.committed, ceiling) - floor), 0,
    );
    const eligible = players.flatMap((p, seat) => (!p.folded && p.committed >= level ? [seat] : []));
    if (amount > 0) pots.push({ amount, eligible });
    floor = level;
  });
  return pots;
}

function finish(s: HandState) {
  refundUncalled(s);
  s.toAct = -1;
  s.done = true;
  const live = liveSeats(s);
  const n = s.players.length;
  const won = new Array<number>(n).fill(0);
  const pots = sidePots(s.players);

  // No flop, no drop: the house takes nothing from a pot that ends before the flop.
  if (s.setup.rake && s.street > 0) {
    s.rakeTaken = Math.min(s.setup.rake.cap, Math.floor(potOf(s) * s.setup.rake.percent));
    let due = s.rakeTaken;
    for (const pot of pots) {
      const take = Math.min(due, pot.amount);
      pot.amount -= take;
      due -= take;
    }
  }

  s.showdown = live.length > 1;
  const board = s.setup.runout;
  const scores = s.showdown ? s.players.map((p, i) => (p.folded ? -1 : evaluate([...s.setup.holes[i], ...board]))) : [];
  const fromButton = (seat: number) => (seat - s.setup.button - 1 + n) % n;
  if (s.showdown) for (const seat of [...live].sort((a, b) => fromButton(a) - fromButton(b))) s.events.push({ type: "show", seat });

  for (const pot of pots) {
    let winners = pot.eligible;
    if (s.showdown) {
      const best = Math.max(...pot.eligible.map((i) => scores[i]));
      winners = pot.eligible.filter((i) => scores[i] === best);
    }
    // Odd dollars go to the winners closest to the left of the button.
    winners = [...winners].sort((a, b) => fromButton(a) - fromButton(b));
    const share = Math.floor(pot.amount / winners.length);
    let odd = pot.amount - share * winners.length;
    for (const w of winners) {
      won[w] += share + (odd > 0 ? 1 : 0);
      if (odd > 0) odd--;
    }
  }
  won.forEach((amount, seat) => {
    if (amount > 0) {
      s.players[seat].stack += amount;
      s.events.push({ type: "win", seat, amount });
    }
  });
  s.net = s.players.map((p, i) => p.stack - s.setup.stacks[i]);
}

/** A finished (or partial) hand: replaying the actions reproduces it exactly. */
export interface HandRecord {
  setup: HandSetup;
  actions: Action[];
}

export function replay(record: HandRecord, steps = record.actions.length): HandState {
  const s = startHand(record.setup);
  for (const a of record.actions.slice(0, steps)) act(s, a);
  return s;
}

export type Position = "UTG" | "UTG+1" | "UTG+2" | "LJ" | "HJ" | "CO" | "BTN" | "SB" | "BB";
export const POSITION_NAMES: Record<Position, string> = {
  UTG: "under the gun", "UTG+1": "under the gun plus one", "UTG+2": "under the gun plus two",
  LJ: "lojack", HJ: "hijack", CO: "cutoff", BTN: "button", SB: "small blind", BB: "big blind",
};
const EARLY_TO_LATE: Position[] = ["UTG", "UTG+1", "UTG+2", "LJ", "HJ", "CO", "BTN"];

export function positionOf(seat: number, button: number, players: number): Position {
  const offset = (seat - button + players) % players;
  if (players === 2) return offset === 0 ? "BTN" : "BB";
  if (offset === 1) return "SB";
  if (offset === 2) return "BB";
  // Shorter tables drop the earliest seats.
  const fromEnd = offset === 0 ? 0 : players - offset;
  return EARLY_TO_LATE[EARLY_TO_LATE.length - 1 - fromEnd];
}
