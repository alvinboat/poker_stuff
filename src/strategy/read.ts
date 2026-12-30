import type { Card } from "@/engine/cards";
import { COMBO_CLASS, removeDead, type Weights } from "@/engine/ranges";
import { boardOf, potOf, type HandState, type Street } from "@/engine/table";
import { boardProfile } from "./board";
import { HAND_PERCENTILE } from "./hands";
import { preflopPolicy, preflopSpot, type Traits } from "./preflop";

const logistic = (x: number) => 1 / (1 + Math.exp(-x));

/**
 * Chance that a holding of this strength continues when it must put in
 * `price` of the final pot (0.25 for a half-pot bet). A raise gets more respect than a bet.
 */
export function continueChance(power: number, price: number, street: Street, t: Traits, facingRaise = false): number {
  // Fitted to how often opponents at each level really fold (scripts/check-folds.ts).
  const base = street === 3 ? 0.51 + 0.1 * t.skill : street === 2 ? 0.55 : 0.49;
  const need = base + 1.15 * (price - 0.2) + 0.6 * Math.max(0, price - 0.36) - 0.42 * (t.stickiness - 0.45) + (facingRaise ? 0.07 : 0);
  return logistic((power - need) / 0.06);
}

export interface BetContext {
  street: Street;
  /** Facing a bet, so this would be a raise. */
  facingBet: boolean;
  /** Called on an earlier street and hasn't shown strength since. */
  wasCalling: boolean;
  /** Acting before whoever bet or raised last, so the habit is to check and wait. */
  beforeRaiser: boolean;
  /** The bet as a share of the pot. */
  size: number;
}

/**
 * Chance that a holding bets, or raises when facing a bet. Live players raise
 * the turn and river almost only with very strong hands, and the same goes for
 * a big bet from someone who has just been calling.
 */
export function aggressionChance(power: number, draw: number, t: Traits, c: BetContext): number {
  const late = c.street >= 2;
  if (c.facingBet || (c.wasCalling && late && c.size > 0.6)) {
    const need = late ? 0.952 - 0.015 * t.skill : 0.955 - 0.03 * t.aggression;
    const value = logistic((power - need) / (late ? 0.013 : 0.025)) * (0.6 + 0.35 * t.aggression);
    const bluff = t.bluff * (late ? 0.03 : 0.06) * (0.3 + t.skill) + (draw > 0.15 ? (late ? 0.05 : 0.22) * t.aggression : 0);
    return Math.min(0.97, value + (1 - value) * bluff);
  }
  // Bigger bets, and bets on later streets, come from stronger hands.
  const need = 0.82 - 0.28 * t.aggression + 0.16 * (Math.min(1.5, c.size) - 0.5) + (late ? 0.03 : 0);
  const value = logistic((power - need) / 0.05) * (0.45 + 0.5 * t.aggression);
  const semi = draw > 0.15 ? 0.45 * t.aggression : 0;
  const air = power < 0.5 ? t.bluff * (0.3 + 0.55 * t.skill) * (late ? 0.8 : 1.1) : 0.1 * t.aggression;
  const chance = Math.min(0.97, value + (1 - value) * Math.max(semi, air));
  return c.beforeRaiser ? chance * LEAD_RATE : chance;
}

/** How often live players bet into the previous raiser, compared with other spots. */
const LEAD_RATE = 0.3;

/** True when the last player to bet or raise on the previous street has yet to act on this one. */
export function actsBeforeRaiser(s: HandState, seat: number): boolean {
  if (s.currentBet > 0 || s.street === 0) return false;
  let raiser = -1;
  for (const e of s.events) {
    if (e.type === "action" && e.street === s.street - 1 && (e.action === "bet" || e.action === "raise")) raiser = e.seat;
  }
  if (raiser < 0 || raiser === seat || s.players[raiser].folded || s.players[raiser].allIn) return false;
  const n = s.players.length;
  const order = (i: number) => (i - s.setup.button - 1 + n) % n;
  return order(raiser) > order(seat);
}

/** True when this player has called after the flop and never bet or raised there. */
export const hasOnlyCalled = (s: HandState, seat: number) => {
  let called = false;
  for (const e of s.events) {
    if (e.type !== "action" || e.seat !== seat || e.street === 0 || e.street === s.street) continue;
    if (e.action === "bet" || e.action === "raise") return false;
    if (e.action === "call") called = true;
  }
  return called;
};

/**
 * What each player could hold, judged only from public actions. Feed it every
 * action before it is applied.
 */
export class TableRead {
  readonly ranges: Weights[];
  /** Ranges before the flop narrowed them, for players who don't pay attention. */
  readonly loose: Weights[];

  constructor(private readonly traits: readonly Traits[]) {
    this.ranges = traits.map(() => new Float32Array(1326).fill(1));
    this.loose = traits.map(() => new Float32Array(1326).fill(1));
  }

  traitsOf(seat: number): Traits {
    return this.traits[seat];
  }

  observe(s: HandState, action: { type: string; to?: number }): void {
    const seat = s.toAct;
    if (action.type === "fold") return;
    const t = this.traits[seat];
    const w = this.ranges[seat];

    if (s.street === 0) {
      const spot = preflopSpot(s, seat);
      const memo = new Map<string, number>();
      for (let i = 0; i < 1326; i++) {
        const h = COMBO_CLASS[i];
        let like = memo.get(h);
        if (like === undefined) {
          const policy = preflopPolicy(h, spot, t);
          // A small floor keeps surprising hands possible.
          like = 0.004 + (action.type === "raise" ? policy.raise : policy.call);
          const size = action.type === "raise" ? action.to! / s.setup.bigBlind : 0;
          if (size > 10) {
            // The range model doesn't know sizes, so trim it here: 15 big blinds or more is mostly big pairs and AK.
            const upTo = Math.max(0.045, 0.2 * (10 / size) ** 0.7);
            like *= 0.02 + 0.98 * logistic((upTo - HAND_PERCENTILE[h]) / 0.012);
          }
          memo.set(h, like);
        }
        w[i] *= like;
      }
      this.loose[seat].set(w);
      return;
    }

    const board = boardOf(s);
    removeDead(w, board);
    removeDead(this.loose[seat], board);
    const { power, draw } = boardProfile(board);
    const owed = s.currentBet - s.players[seat].bet;
    const pot = potOf(s);
    const price = owed > 0 ? owed / (pot + owed) : 0;
    const size = action.type === "raise" ? Math.min(2, (action.to! - s.players[seat].bet) / Math.max(1, pot)) : 0.5;
    const context: BetContext = { street: s.street, facingBet: owed > 0, wasCalling: hasOnlyCalled(s, seat), beforeRaiser: actsBeforeRaiser(s, seat), size };
    for (let i = 0; i < 1326; i++) {
      if (!w[i]) continue;
      const bets = aggressionChance(power[i], draw[i], t, context);
      let like: number;
      if (action.type === "raise") like = bets;
      else if (owed > 0) like = continueChance(power[i], price, s.street, t, s.players[seat].bet > 0) * (1 - bets);
      else like = 1 - bets;
      // A tiny floor keeps surprising hands possible without letting them pile up.
      w[i] *= 0.002 + like;
    }
  }

  /** The range for a seat with the known cards removed. */
  rangeFor(seat: number, dead: readonly Card[]): Weights {
    return removeDead(Float32Array.from(this.ranges[seat]), dead);
  }
}
