import type { Card } from "@/engine/cards";
import { COMBO_CLASS, removeDead, type Weights } from "@/engine/ranges";
import { boardOf, potOf, type HandState, type Street } from "@/engine/table";
import { boardProfile } from "./board";
import { preflopPolicy, preflopSpot, type Traits } from "./preflop";

const logistic = (x: number) => 1 / (1 + Math.exp(-x));

/**
 * Chance that a holding of this strength continues when it must put in
 * `price` of the final pot (0.25 for a half-pot bet).
 */
export function continueChance(power: number, price: number, street: Street, t: Traits): number {
  // Fitted to how often opponents at each level really fold (scripts/check-folds.ts).
  const base = street === 3 ? 0.46 + 0.13 * t.skill : street === 2 ? 0.52 : 0.47;
  const need = base + 1.15 * (price - 0.2) - 0.42 * (t.stickiness - 0.45);
  return logistic((power - need) / 0.06);
}

/** Chance that a holding bets (nothing to call) or raises (facing a bet). */
export function aggressionChance(power: number, draw: number, facingBet: boolean, t: Traits): number {
  const need = facingBet ? 0.95 - 0.08 * t.aggression : 0.84 - 0.28 * t.aggression;
  const value = logistic((power - need) / 0.05) * (0.45 + 0.5 * t.aggression);
  const semi = draw > 0.15 ? 0.45 * t.aggression : 0;
  const air = power < 0.5 ? t.bluff * (facingBet ? 0.15 : 0.75) : 0.1 * t.aggression * (facingBet ? 0.2 : 1);
  return Math.min(0.97, value + (1 - value) * Math.max(semi * (facingBet ? 0.4 : 1), air));
}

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
    // Bigger bets come from stronger or emptier hands.
    const size = action.type === "raise" ? Math.min(2, (action.to! - s.players[seat].bet) / Math.max(1, pot)) : 0;
    const habits = size > 0.8 ? { ...t, aggression: t.aggression * 0.85 } : t;
    for (let i = 0; i < 1326; i++) {
      if (!w[i]) continue;
      const bets = aggressionChance(power[i], draw[i], owed > 0, habits);
      let like: number;
      if (action.type === "raise") like = bets;
      else if (owed > 0) like = continueChance(power[i], price, s.street, t) * (1 - bets);
      else like = 1 - bets;
      w[i] *= 0.02 + like;
    }
  }

  /** The range for a seat with the known cards removed. */
  rangeFor(seat: number, dead: readonly Card[]): Weights {
    return removeDead(Float32Array.from(this.ranges[seat]), dead);
  }
}
