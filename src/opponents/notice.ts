import { COMBO_CLASS } from "@/engine/ranges";
import { boardOf, potOf, type Action, type HandState } from "@/engine/table";
import { boardProfile } from "@/strategy/board";
import { preflopPolicy, preflopSpot, type Traits } from "@/strategy/preflop";
import { actsBeforeRaiser, aggressionChance, answering, continueChance, hasOnlyCalled, isCrowd, standingOf, type TableRead } from "@/strategy/read";

/** From this rating up, opponents pay attention to how the learner plays. */
export const NOTICES = 1100;

/** How many decisions it takes before a habit counts for half of what it shows. */
const PATIENCE = 25;
const unit = (x: number) => Math.max(0.02, Math.min(0.98, x));

interface Habit { seen: number; expected: number; n: number }

/**
 * What good players notice about the learner over a session: playing, betting or
 * calling more or less often than is usual at this table. Uses only public actions.
 */
export class Notice {
  private readonly plays: Habit = { seen: 0, expected: 0, n: 0 };
  private readonly bets: Habit = { seen: 0, expected: 0, n: 0 };
  private readonly calls: Habit = { seen: 0, expected: 0, n: 0 };

  constructor(private readonly typical: Traits) {}

  /** Takes note of an action about to be made. `read` holds the range so far. */
  observe(s: HandState, action: Action, read: TableRead): void {
    const seat = s.toAct;
    const t = this.typical;
    const owed = s.currentBet - s.players[seat].bet;
    const w = read.ranges[seat];
    /** Average over everything the learner could hold. */
    const usual = (chance: (i: number) => number) => {
      let sum = 0;
      let all = 0;
      for (let i = 0; i < 1326; i++) {
        if (!w[i]) continue;
        sum += w[i] * chance(i);
        all += w[i];
      }
      return all ? sum / all : 0;
    };
    const note = (h: Habit, did: boolean, expected: number) => {
      h.seen += did ? 1 : 0;
      h.expected += expected;
      h.n++;
    };
    if (s.street === 0) {
      const spot = preflopSpot(s, seat);
      if (spot.canCheck) return;
      const memo = new Map<string, number>();
      note(this.plays, action.type !== "fold", usual((i) => {
        const h = COMBO_CLASS[i];
        if (!memo.has(h)) memo.set(h, 1 - preflopPolicy(h, spot, t).fold);
        return memo.get(h)!;
      }));
      return;
    }
    const { power, draw } = boardProfile(boardOf(s));
    if (owed > 0) {
      const price = owed / (potOf(s) + owed);
      const asked = answering(s, seat, standingOf(w, power), read.bettor);
      note(this.calls, action.type !== "fold", usual((i) => continueChance(power[i], price, s.street, t, asked)));
    } else {
      const context = { street: s.street, facingBet: false, wasCalling: hasOnlyCalled(s, seat), beforeRaiser: actsBeforeRaiser(s, seat), crowd: isCrowd(s), size: 0.6 };
      note(this.bets, action.type === "raise", usual((i) => aggressionChance(power[i], draw[i], t, context)));
    }
  }

  /** Adds what was seen elsewhere, such as in one more hand. */
  add(other: Notice): void {
    for (const k of ["plays", "bets", "calls"] as const) {
      this[k].seen += other[k].seen;
      this[k].expected += other[k].expected;
      this[k].n += other[k].n;
    }
  }

  /** The learner's habits as they look by now. Starts out as a typical player here. */
  traits(): Traits {
    const t = this.typical;
    const off = (h: Habit) => (h.seen - h.expected) / (h.n + PATIENCE);
    const [plays, bets, calls] = [off(this.plays), off(this.bets), off(this.calls)];
    return {
      ...t,
      // Someone far from the usual number of hands isn't following a chart. They may still play well after the flop.
      skill: t.skill * (1 - Math.min(0.5, 2 * Math.abs(plays))),
      looseness: unit(t.looseness + 1.5 * plays),
      aggression: unit(t.aggression + 1.6 * bets),
      bluff: unit(t.bluff + 1.6 * bets),
      stickiness: unit(t.stickiness + 2.4 * calls),
    };
  }
}
