/**
 * Finds hands worth practising. Real hands are played against the computer
 * opponents until one reaches the kind of decision a lesson is about, so the
 * betting that led there makes sense and the usual grading applies.
 */
import type { Card } from "@/engine/cards";
import { pick, randomInt, type Rng } from "@/engine/rng";
import {
  act, dealHand, legalActions, positionOf, potOf, startHand, type Action, type HandRecord, type HandState, type Position, type Street,
} from "@/engine/table";
import { handClass } from "@/engine/ranges";
import { HERO } from "@/game/session";
import { BIG_BLIND, BUY_IN, SMALL_BLIND } from "@/game/stakes";
import { decide } from "@/opponents/decide";
import { levelById, type LevelId } from "@/opponents/levels";
import { CAST, createStyled, createTable, styleTraits, type Opponent, type Style } from "@/opponents/profile";
import { gradeDecision } from "@/grading/grade";
import { analyse } from "@/strategy/ev";
import { isBorderline, preflopSpot, soundPlay, type Traits } from "@/strategy/preflop";
import { TableRead } from "@/strategy/read";
import type { Lesson, Rule } from "./taught";

export type Kind = "fold" | "check" | "call" | "raise";

export interface SpotFilter {
  level: LevelId;
  /** The street the decision is on. Hands that go past it are abandoned. */
  street: Street;
  positions?: readonly Position[];
  /** A quick test of the cards, before anything is played. The board is the one that will come. */
  cards?: (hole: readonly Card[], board: readonly Card[], position: Position) => boolean;
  /** Starting stacks, learner first. $200 each if left out. */
  stacks?: (rng: Rng, players: number) => number[];
  /** Seat one known kind of player, who has to be in the hand. Their habits are shown and used in the grading. */
  styles?: readonly Style[];
  /** True when the learner, now due to act, has reached the kind of decision wanted. */
  at: (s: HandState) => boolean;
  /** Best plays to mix evenly, so the answer isn't always the same. */
  want?: readonly Kind[];
  /** What the lesson says. Hands it doesn't settle, or where it disagrees with the best play, are skipped. */
  rule?: Rule;
  /** Smallest gap between the best kind of play and the next, as a share of the pot. */
  clear?: number;
}

export interface Spot {
  hand: HandState;
  record: HandRecord;
  read: TableRead;
  opponents: (Opponent | null)[];
  names: string[];
  /** The best kind of play at the key decision, and its lead over the next best as a share of the pot. */
  best: { kind: Kind; gap: number };
  /** What the day's lesson says about the key decision. */
  lesson: Lesson | null;
}

/** How the learner's seat is played until the decision arrives: soundly. */
const STEADY: Traits = { skill: 1, looseness: 0.22, aggression: 0.6, bluff: 0.25, stickiness: 0.42 };
const PLAYERS = 9;
/** A lead this big makes the best kind of play a fair test. */
export const CLEAR = 0.08;

export function buttonFor(position: Position, players = PLAYERS): number {
  for (let b = 0; b < players; b++) if (positionOf(HERO, b, players) === position) return b;
  throw new Error(`No ${position} with ${players} players`);
}

export function apply(spot: Spot, action: Action): void {
  spot.read.observe(spot.hand, action);
  act(spot.hand, action);
  spot.record.actions.push(action);
}

/** The best kind of play here, and how clearly it beats the next best kind. */
export function bestKind(s: HandState, read: TableRead, rng: Rng): { kind: Kind; gap: number } {
  const legal = legalActions(s);
  if (s.street === 0) {
    const spot = preflopSpot(s, s.toAct);
    const priced = gradeDecision(s, { type: "fold" }, read, 0, 500).numbers;
    if (priced) {
      // Calling ends the betting, so the price decides and not the chart.
      const { ev } = priced.options[1];
      return { kind: ev > 0 ? "call" : "fold", gap: Math.abs(ev) / (potOf(s) + legal.callAmount) };
    }
    const hand = handClass(...s.setup.holes[s.toAct]);
    const play = soundPlay(hand, spot);
    const kind: Kind = play === "call" && legal.canCheck ? "check" : play;
    const murky = (["fold", "call", "raise"] as const).some((p) => p !== play && isBorderline(hand, spot, p));
    return { kind, gap: murky ? 0 : 1 };
  }
  const a = analyse(s, read, 500, rng);
  const best = new Map<Kind, number>();
  for (const o of a.options) best.set(o.action.type, Math.max(best.get(o.action.type) ?? -Infinity, o.ev));
  const ranked = [...best].sort((x, y) => y[1] - x[1]);
  return { kind: ranked[0][0], gap: ranked.length > 1 ? (ranked[0][1] - ranked[1][1]) / (a.pot + a.toCall) : 1 };
}

/** Plays hands until one fits. Settles for a less clear-cut one when time runs short. */
export function findSpot(f: SpotFilter, rng: Rng, budgetMs = 1500): Spot {
  const spot = trySpot(f, rng, budgetMs, budgetMs * 12);
  if (!spot) throw new Error("Couldn’t find a suitable hand");
  return spot;
}

/** The same, but comes back empty-handed after a while, for callers that can ask for something else. */
export function trySpot(f: SpotFilter, rng: Rng, budgetMs: number, giveUpMs: number): Spot | null {
  const started = performance.now();
  let wanted = f.want ? pick(rng, f.want) : null;
  let fallback: Spot | null = null;
  for (let tries = 0; ; tries++) {
    const spent = performance.now() - started;
    if (spent > budgetMs && fallback) return fallback;
    // Some plays are rarely right. After a fair search, any play this table asks for will do.
    if (spent > budgetMs) wanted = null;
    if (spent > giveUpMs) return null;

    const position = f.positions ? pick(rng, f.positions) : null;
    const button = position ? buttonFor(position) : randomInt(rng, PLAYERS);
    const stacks = f.stacks?.(rng, PLAYERS) ?? Array<number>(PLAYERS).fill(BUY_IN);
    const deal = () => dealHand(rng, { stacks, button, smallBlind: SMALL_BLIND, bigBlind: BIG_BLIND, rake: levelById(f.level).rake });
    let setup = deal();
    if (f.cards) {
      let left = 3000;
      while (left-- && !f.cards(setup.holes[HERO], setup.runout, positionOf(HERO, button, PLAYERS))) setup = deal();
      if (left < 0) continue;
    }

    const level = levelById(f.level);
    const table = createTable(rng, level, PLAYERS - 1);
    const opponents: (Opponent | null)[] = [null, ...table];
    let typed = -1;
    if (f.styles) {
      typed = 1 + randomInt(rng, PLAYERS - 1);
      const style = pick(rng, f.styles);
      const styled = createStyled(rng, style, table.map((o) => o.name));
      opponents[typed] = { ...styled, name: CAST[style] ?? styled.name };
    }
    const spot: Spot = {
      hand: startHand(setup),
      record: { setup, actions: [] },
      read: new TableRead(opponents.map((o, i) => (i === typed ? styleTraits(o!.style) : level.typical))),
      opponents,
      names: opponents.map((o) => o?.name ?? "You"),
      best: { kind: "check", gap: 0 },
      lesson: null,
    };
    const s = spot.hand;
    while (!s.done && s.street <= f.street && !s.players[HERO].folded) {
      if (s.toAct === HERO && s.street === f.street && f.at(s) && (typed < 0 || onlyRival(s) === typed)) {
        const lesson = (spot.lesson = f.rule?.(s) ?? null);
        if (lesson && (wanted ? !lesson.plays.includes(wanted) : !lesson.plays.length)) break;
        // Quizzes about what someone has don't need the best play worked out.
        if (f.clear === -1 && f.street > 0) return spot;
        const { kind, gap } = (spot.best = bestKind(s, spot.read, rng));
        if (lesson && !lesson.plays.includes(kind)) break;
        if (f.want && !f.want.includes(kind)) break;
        if (gap >= (f.clear ?? CLEAR) && (!wanted || kind === wanted)) return spot;
        if (!fallback && gap >= Math.min(0.03, f.clear ?? CLEAR)) fallback = spot;
        break;
      }
      // Getting to the decision doesn't need the experts' slow, exact play.
      apply(spot, decide(s, s.toAct === HERO ? STEADY : { ...opponents[s.toAct]!.traits, balanced: false }, spot.read, rng, 60));
    }
  }
}

/** The one opponent left, or -1 when there are several. */
export function onlyRival(s: HandState): number {
  const live = s.players.flatMap((p, i) => (i !== HERO && !p.folded ? [i] : []));
  return live.length === 1 ? live[0] : -1;
}

// ---------------------------------------------------------------- tests for the `at` of a filter

export const rivals = (s: HandState) => s.players.filter((p, i) => i !== HERO && !p.folded).length;
export const facing = (s: HandState) => legalActions(s).callAmount;
/** The bet being faced as a share of the pot before it. */
export const facingShare = (s: HandState) => facing(s) / Math.max(1, potOf(s) - facing(s));
/** True when the learner made the last bet or raise on the previous street. */
export function hasLead(s: HandState): boolean {
  let last = -1;
  for (const e of s.events) if (e.type === "action" && e.street === s.street - 1 && (e.action === "bet" || e.action === "raise")) last = e.seat;
  return last === HERO;
}
/** It's the turn, the learner called a flop bet, and whoever made it has checked. */
export function calledFlop(s: HandState): boolean {
  const did = (street: Street, action: string) => s.events.flatMap((e) => (e.type === "action" && e.street === street && e.action === action ? [e.seat] : []));
  const bettor = did(1, "bet")[0];
  return s.street === 2 && !did(1, "raise").length && did(1, "call").includes(HERO) && did(2, "check").includes(bettor);
}
export const raisesSoFar = (s: HandState, street: Street = s.street) =>
  s.events.filter((e) => e.type === "action" && e.street === street && (e.action === "raise" || e.action === "bet")).length;
export const heroActed = (s: HandState, street: Street = s.street) =>
  s.events.some((e) => e.type === "action" && e.seat === HERO && e.street === street);
