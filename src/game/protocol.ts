import type { Card } from "@/engine/cards";
import { boardOf, legalActions, potOf, positionOf, type Action, type HandRecord, type HandState, type LegalActions, type Position, type Street } from "@/engine/table";
import type { Decision } from "@/grading/grade";
import type { LevelId } from "@/opponents/levels";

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
  done: boolean;
  showdown: boolean;
  rake: number;
  smallBlind: number;
  bigBlind: number;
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
    legal: s.toAct === hero ? legalActions(s) : null,
    done: s.done,
    showdown: s.showdown,
    rake: s.rakeTaken,
    smallBlind: s.setup.smallBlind,
    bigBlind: s.setup.bigBlind,
  };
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
  | { type: "facts" };

export type FromWorker =
  | { type: "view"; view: TableView; boughtIn: number }
  | { type: "finished"; view: TableView; all: TableView; hand: SavedHand; decisions: Decision[]; stack: number; boughtIn: number }
  | { type: "facts"; facts: LiveFacts }
  | { type: "error"; message: string };
