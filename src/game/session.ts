import { seededRng, type Rng } from "@/engine/rng";
import { act, dealHand, startHand, type Action, type HandRecord, type HandState } from "@/engine/table";
import { decide } from "@/opponents/decide";
import { levelById, type LevelId } from "@/opponents/levels";
import { Notice, NOTICES } from "@/opponents/notice";
import { createOpponent, createTable, currentTraits, isDecent, updateMood, type Opponent } from "@/opponents/profile";
import { TableRead } from "@/strategy/read";
import { BIG_BLIND, BUY_IN, SMALL_BLIND } from "./stakes";

/** The learner always sits here. */
export const HERO = 0;

export interface Seat {
  stack: number;
  /** null for the learner. */
  opponent: Opponent | null;
}

/** A cash table that deals hand after hand. Runs inside a worker, or directly in scripts. */
export class Session {
  readonly level;
  readonly seats: Seat[];
  button: number;
  hand!: HandState;
  read!: TableRead;
  /** The same, as it looks to good players, who have noticed how the learner plays. */
  private sharp!: TableRead;
  private readonly habits: Notice;
  record!: HandRecord;
  /** What changed at the table before this hand. */
  notice = "";
  /** Dollars the learner has put on the table. */
  boughtIn = BUY_IN;
  readonly rng: Rng;

  constructor(levelId: LevelId, seed: number, players = 9) {
    this.rng = seededRng(seed);
    this.level = levelById(levelId);
    this.habits = new Notice(this.level.typical);
    const table = createTable(this.rng, this.level, players - 1);
    this.seats = [
      { stack: BUY_IN, opponent: null },
      // Real tables have a spread of stacks, not nine identical ones.
      ...table.map((opponent) => ({ stack: 80 + Math.round(this.rng() * 44) * 5, opponent })),
    ];
    this.button = Math.floor(this.rng() * players);
  }

  deal(): void {
    if (this.hand) this.settleTable();
    this.button = (this.button + 1) % this.seats.length;
    const setup = dealHand(this.rng, {
      stacks: this.seats.map((s) => s.stack),
      button: this.button,
      smallBlind: SMALL_BLIND,
      bigBlind: BIG_BLIND,
      rake: this.level.rake,
    });
    this.record = { setup, actions: [] };
    this.hand = startHand(setup);
    // Everyone judges the others by how this kind of table usually plays.
    this.read = new TableRead(setup.stacks.map(() => this.level.typical));
    this.sharp = new TableRead(setup.stacks.map((_, i) => (i === HERO ? this.habits.traits() : this.level.typical)), this.level.typical);
  }

  /** Carries results over: stacks, moods, top-ups and new faces. Notes anything the learner would wonder about. */
  private settleTable(): void {
    const news: string[] = [];
    this.seats.forEach((seat, i) => {
      seat.stack = this.hand.players[i].stack;
      const o = seat.opponent;
      if (!o) {
        if (seat.stack < BUY_IN / 2) {
          const added = BUY_IN - seat.stack;
          this.boughtIn += added;
          seat.stack = BUY_IN;
          news.push(`You add $${added} to get back to $${BUY_IN}.`);
        }
        return;
      }
      updateMood(o, this.hand.net[i] / BIG_BLIND);
      const broke = seat.stack === 0;
      // Someone who has won a great deal cashes out, which keeps the table near normal depth.
      const cashesOut = seat.stack > 700;
      if (cashesOut || (broke && this.rng() < 0.5)) {
        const names = this.seats.flatMap((x) => (x.opponent ? [x.opponent.name] : []));
        seat.opponent = createOpponent(this.rng, this.level, names, isDecent(o));
        news.push(`${o.name} ${cashesOut ? `leaves with $${seat.stack}` : "is out of chips and leaves"}. ${seat.opponent.name} takes the seat.`);
        seat.stack = BUY_IN;
      } else if (seat.stack < 60) {
        if (broke) news.push(`${o.name} buys back in for $${BUY_IN}.`);
        seat.stack = BUY_IN;
      }
    });
    this.notice = news.join(" ");
  }

  get waitingForHero(): boolean {
    return !this.hand.done && this.hand.toAct === HERO;
  }

  apply(action: Action): void {
    if (this.hand.toAct === HERO) this.habits.observe(this.hand, action, this.read);
    this.read.observe(this.hand, action);
    this.sharp.observe(this.hand, action);
    act(this.hand, action);
    this.record.actions.push(action);
  }

  /** Plays one opponent action and returns it. */
  stepOpponent(): Action {
    const o = this.seats[this.hand.toAct].opponent;
    if (!o) throw new Error("It’s the learner’s turn");
    const action = decide(this.hand, currentTraits(o), o.rating >= NOTICES ? this.sharp : this.read, this.rng);
    this.apply(action);
    return action;
  }
}
