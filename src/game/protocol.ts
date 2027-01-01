import type { Card } from "@/engine/cards";
import { boardOf, legalActions, potOf, positionOf, type Action, type HandRecord, type HandState, type LegalActions, type Position, type Street } from "@/engine/table";
import type { Decision } from "@/grading/grade";
import type { LevelId } from "@/opponents/levels";
import type { Style } from "@/opponents/profile";
import { preflopSpot, standardRaise } from "@/strategy/preflop";
import { historyLines } from "./history";

export interface SeatView {
  name: string;
  position: Position;
  stack: number;
  bet: number;
  folded: boolean;
  allIn: boolean;
  /** null while the cards are hidden. */
  cards: [Card, Card] | null;
  /** The latest thing this player did on this street. */
  last: string | null;
  won: number;
  /** A label under the name, such as the kind of player on a practice table. */
  note?: string;
}

/** What the screen is allowed to show. Hidden cards never leave the worker during a hand. */
export interface TableView {
  seats: SeatView[];
  button: number;
  board: Card[];
  street: Street;
  /** Whole pot, including bets on this street. */
  pot: number;
  toAct: number;
  legal: LegalActions | null;
  /** The usual size of a raise before the flop, when it's the learner's turn. */
  usual?: number;
  done: boolean;
  showdown: boolean;
  rake: number;
  smallBlind: number;
  bigBlind: number;
  /** The hand so far in plain words. */
  log: string[];
  /** Leave out the seat names, when finding your seat is the exercise. */
  hideSeats?: boolean;
}

export function viewOf(s: HandState, names: readonly string[], hero: number, reveal: "hero" | "showdown" | "all" = "showdown"): TableView {
  const n = s.players.length;
  const last = new Map<number, string>();
  const won = new Map<number, number>();
  for (const e of s.events) {
    if (e.type === "street") last.clear();
    if (e.type === "blind") last.set(e.seat, "Blind");
    if (e.type === "win") won.set(e.seat, e.amount);
    if (e.type === "action") {
      const word = { fold: "Fold", check: "Check", call: "Call", bet: "Bet", raise: "Raise" }[e.action];
      last.set(e.seat, e.allIn && e.action !== "fold" ? "All in" : word);
    }
  }
  return {
    seats: s.players.map((p, i) => ({
      name: names[i],
      position: positionOf(i, s.setup.button, n),
      stack: p.stack,
      bet: s.done ? 0 : p.bet,
      folded: p.folded,
      allIn: p.allIn && !s.done,
      cards: i === hero || reveal === "all" || (reveal === "showdown" && s.done && s.showdown && !p.folded) ? s.setup.holes[i] : null,
      last: last.get(i) ?? null,
      won: won.get(i) ?? 0,
    })),
    button: s.setup.button,
    board: boardOf(s),
    street: s.street,
    pot: potOf(s),
    toAct: s.toAct,
    legal: hero >= 0 && s.toAct === hero ? legalActions(s) : null,
    ...(hero >= 0 && s.toAct === hero && s.street === 0 && { usual: Math.round(standardRaise(preflopSpot(s, hero)) * s.setup.bigBlind) }),
    done: s.done,
    showdown: s.showdown,
    rake: s.rakeTaken,
    smallBlind: s.setup.smallBlind,
    bigBlind: s.setup.bigBlind,
    log: historyLines(s, names),
  };
}

/** The table without the buttons, for when there's a question to answer instead. */
export const still = (v: TableView): TableView => ({ ...v, legal: null, done: false, showdown: false, seats: v.seats.map((s) => ({ ...s, won: 0 })) });

/**
 * The moments between one action and what follows it: the action itself, with
 * the bets still out, then each new board card. Without these, the last call of
 * a street would vanish the instant it was made. Empty when play just moves on.
 */
export function framesBetween(before: HandState, after: HandState, names: readonly string[], hero: number, reveal: "hero" | "showdown" | "all" = "hero"): TableView[] {
  const fresh = after.events.slice(before.events.length);
  const action = fresh.find((e) => e.type === "action");
  const streets = fresh.flatMap((e) => (e.type === "street" ? [e.street] : []));
  if (!action || (!streets.length && !after.done)) return [];
  const lines = historyLines(after, names);
  const shown = reveal === "all" ? "all" : "hero";

  const first = viewOf(before, names, hero, shown);
  const word = { fold: "Fold", check: "Check", call: "Call", bet: "Bet", raise: "Raise" }[action.action];
  const actor = first.seats[action.seat];
  first.seats[action.seat] = {
    ...actor,
    stack: actor.stack - action.amount,
    bet: action.to,
    folded: action.action === "fold",
    allIn: action.allIn,
    last: action.allIn && action.action !== "fold" ? "All in" : word,
  };
  const frames = [{ ...first, pot: first.pot + action.amount, toAct: -1, legal: null, log: lines.slice(0, before.events.length + 1) }];

  // When the betting is over early, the rest of the board still comes a street at a time.
  const last = viewOf(after, names, hero, shown);
  const dealt = after.done ? streets : streets.slice(0, -1);
  for (const street of dealt) {
    const upTo = after.events.findIndex((e) => e.type === "street" && e.street === street) + 1;
    frames.push({
      ...last,
      street,
      board: after.setup.runout.slice(0, street + 2),
      done: false, showdown: false, toAct: -1, legal: null, rake: 0,
      seats: last.seats.map((s, i) => ({
        ...s,
        won: 0, bet: 0, last: null,
        stack: s.stack - s.won,
        allIn: !s.folded && s.stack - s.won === 0,
        cards: shown === "all" || i === hero ? s.cards : null,
      })),
      log: lines.slice(0, upTo),
    });
  }
  return frames;
}

/** A finished hand as saved for review. */
export interface SavedHand {
  record: HandRecord;
  names: string[];
  net: number;
  /** Hands with a hint don't count toward the rating. */
  hinted: boolean;
}

/** Facts for the coach about a live decision. Contains nothing the learner can't see. */
export interface LiveFacts {
  cards: string;
  board: string;
  position: string;
  street: string;
  pot: number;
  toCall: number;
  stack: number;
  opponents: number;
  history: string[];
  /** The app's own calculation for the coach to lean on. */
  best: string;
  why: string;
  equity: number | null;
  required: number | null;
}

export type ToWorker =
  | { type: "start"; level: LevelId; seed: number }
  | { type: "deal" }
  | { type: "step" }
  | { type: "skip" }
  | { type: "act"; action: Action }
  | { type: "facts" }
  /** Grades finished hands again, for the review. Needs no game. */
  | { type: "review"; level: LevelId; records: HandRecord[] };

export type FromWorker =
  /** `frames` are shown briefly, in order, before `view`. `notice` is news from between hands. */
  | { type: "view"; view: TableView; frames: TableView[]; notice: string }
  | { type: "finished"; view: TableView; frames: TableView[]; all: TableView; hand: SavedHand; decisions: Decision[]; stack: number; boughtIn: number; styles: Record<string, Style> }
  | { type: "facts"; facts: LiveFacts }
  | { type: "reviewed"; hand: number; decisions: Decision[] }
  | { type: "error"; message: string };
