import type { Card } from "@/engine/cards";
import { ALL_COMBOS, COMBO_CLASS, removeDead, type Weights } from "@/engine/ranges";
import { boardOf, potOf, type HandState, type Street } from "@/engine/table";
import { bookFor } from "@/solver/book";
import { boardProfile } from "./board";
import { HAND_PERCENTILE } from "./hands";
import { preflopPolicy, preflopSpot, type Traits } from "./preflop";

const logistic = (x: number) => 1 / (1 + Math.exp(-x));

/** How strong a player's range usually is, on average. */
const USUAL = 0.64;

export interface CallContext {
  /** Facing a raise of their own bet, which gets more respect than a bet. */
  facingRaise?: boolean;
  /** Called on an earlier street. Weaker players then want to see it through. */
  called?: boolean;
  /** More than one opponent left. */
  crowd?: boolean;
  /** Average strength of everything they could hold here. People call lighter when nobody has shown much. */
  standing?: number;
}

/** Average strength of a range on this board. */
export function standingOf(range: Weights, power: ArrayLike<number>): number {
  let sum = 0;
  let all = 0;
  for (let i = 0; i < range.length; i++) {
    sum += range[i] * power[i];
    all += range[i];
  }
  return all ? sum / all : USUAL;
}

/** Chance that a holding of this strength continues when it must put in `price` of the final pot (0.25 for a half-pot bet). */
export function continueChance(power: number, price: number, street: Street, t: Traits, c: CallContext = {}): number {
  // Fitted to what opponents at each level really do.
  const need = [0.498, 0.498, 0.583 + 0.114 * t.skill, 0.646 + 0.044 * t.skill][street] + (1.292 + 0.728 * t.skill) * (price - 0.25) + 5.096 * (1 - 0.6 * t.skill) * Math.max(0, price - 0.36) - 0.296 * (t.stickiness - 0.45)
    + (c.facingRaise ? 0.143 : 0) - (c.called ? 0.147 * (1 - t.skill) : 0) + (c.crowd ? 0.159 : 0) + 0.721 * ((c.standing ?? USUAL) - USUAL);
  // Having a pair or not makes the biggest difference, and almost nobody folds the very best hands.
  const pair = (street > 1 ? 0.264 : 0.076) * (logistic((power - 0.5) / 0.02) - 0.5);
  return logistic((power + pair + 3.474 * Math.max(0, power - 0.85) - need) / 0.189);
}

export interface BetContext {
  street: Street;
  /** Facing a bet, so this would be a raise. */
  facingBet: boolean;
  /** Called on an earlier street and hasn't shown strength since. */
  wasCalling: boolean;
  /** Acting before whoever bet or raised last, so the habit is to check and wait. */
  beforeRaiser: boolean;
  /** More than one opponent left. */
  crowd: boolean;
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
    // The weaker the player, the better the hand a late raise means.
    const need = late ? 0.97 - 0.02 * t.skill : 1.002 - 0.047 * t.skill;
    const value = logistic((power - need) / (late ? 0.009 : 0.029)) * Math.min(1, late ? 0.166 + 0.729 * t.skill ** 2 : 1 + 0.029 * t.skill);
    // Only good players bluff this way, with hands that can't win by calling. On the turn and river that means the very best.
    const bluff = (late ? 0.079 * t.skill ** 6 : 0.001 + 0.044 * t.skill) * logistic((0.5 - power) / 0.05) + (!late && draw > 0.15 ? 0.165 * t.skill ** 2 : 0);
    return Math.min(0.97, value + (1 - value) * bluff);
  }
  // Strong hands bet for value, and some of the weak ones bluff. The middle mostly checks.
  // Among weaker players a bigger bet means a better hand. Also fitted to what opponents really do.
  const need = 0.903 + 0.16 * (1 - t.skill ** 2) * (Math.min(1.5, c.size) - 0.6) + (c.wasCalling ? 0.038 : 0);
  const value = logistic((power - need) / 0.06);
  // Everyone bluffs far less into a crowd, or after only calling.
  const willing = 0.287 * t.bluff + 0.462 * t.aggression + [0, 0.248, 0.137, -0.096][c.street] * t.skill - 0.146;
  const nerve = c.crowd ? willing * (0.914 - 0.485 * t.skill) : willing + 0.023 * (1 - t.skill);
  // On the river, good players bluff with the hands that can't win any other way.
  const hopeless = c.street === 3 ? 1 + 0.748 * t.skill * logistic((0.4 - power) / 0.05) : 1;
  const bluff = Math.max(0.01, nerve) * (c.wasCalling ? 0.228 + 0.84 * (1 - t.skill) : 1) * hopeless;
  // Betting into the player who raised is rare, and mostly means a very good hand.
  if (c.beforeRaiser) return 0.406 * logistic((power - 0.94) / 0.035) + 0.157 * bluff;
  return Math.min(0.97, value + (1 - value) * Math.min(1, bluff));
}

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

export const isCrowd = (s: HandState) => s.players.filter((p) => !p.folded).length > 2;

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

/** How this player sees the bet they're facing. */
export const answering = (s: HandState, seat: number, standing?: number): CallContext => ({
  facingRaise: s.players[seat].bet > 0, called: hasOnlyCalled(s, seat), crowd: isCrowd(s), standing,
});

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
    const context: BetContext = { street: s.street, facingBet: owed > 0, wasCalling: hasOnlyCalled(s, seat), beforeRaiser: actsBeforeRaiser(s, seat), crowd: isCrowd(s), size };
    const asked = answering(s, seat, owed > 0 ? standingOf(w, power) : undefined);
    // The better the player, the more often they follow balanced play where it is known.
    const trust = t.skill ** 2;
    const book = trust > 0.2 ? bookFor(s) : null;
    for (let i = 0; i < 1326; i++) {
      if (!w[i]) continue;
      const bets = aggressionChance(power[i], draw[i], t, context);
      let like: number;
      if (action.type === "raise") like = bets;
      else if (owed > 0) like = continueChance(power[i], price, s.street, t, asked) * (1 - bets);
      else like = 1 - bets;
      const split = book?.(ALL_COMBOS[i]);
      if (split) like += trust * ((action.type === "raise" ? (owed > 0 ? split[2] : split[1] + split[2]) : split[owed > 0 ? 1 : 0]) - like);
      // A tiny floor keeps surprising hands possible without letting them pile up.
      w[i] *= 0.0003 + like;
    }
  }

  /** The range for a seat with the known cards removed. */
  rangeFor(seat: number, dead: readonly Card[]): Weights {
    return removeDead(Float32Array.from(this.ranges[seat]), dead);
  }
}
