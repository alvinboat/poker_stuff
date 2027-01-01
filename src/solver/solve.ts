/**
 * Works out balanced (GTO) play for two players from any point after the flop.
 * Both sides keep adjusting to each other (discounted regret matching) until neither can gain by
 * changing. `gain` says how far from that the answer still is.
 */
import { deckWithout, rankOf, suitOf, type Card } from "@/engine/cards";
import { categoryOf, evaluate } from "@/engine/evaluate";
import { ALL_COMBOS, type Weights } from "@/engine/ranges";
import { shuffle, type Rng } from "@/engine/rng";

/** Who is due to act: 0 is first to act on every street, 1 is last. */
export type Side = 0 | 1;

export interface Menu {
  /** Bets to consider on each street (flop, turn, river), as shares of the pot. */
  bets: readonly (readonly number[])[];
  /** Raises to consider, as shares of the pot after calling. */
  raises: readonly number[];
  /** Bets and raises allowed on one street. */
  most: number;
  /** Set to false when the first to act always checks to the raiser on the opening street, as balanced play nearly does. */
  lead?: boolean;
}

export interface Problem {
  board: readonly Card[];
  /** Chips in the middle when the street began, and what each side had left then. */
  pot: number;
  stack: number;
  /** Hands each side can hold, first to act first. */
  ranges: readonly [Weights, Weights];
  menu: Menu;
  /** Betting already under way on this street: chips each side has put in. `pot` leaves them out. */
  facing?: { toAct: Side; bets: [number, number]; raises: number };
  rake?: { percent: number; cap: number } | null;
  /** The hand the answer is for. The cards looked at then help it as often as the whole deck would. */
  hole?: readonly [Card, Card];
}

export interface Act {
  type: "fold" | "check" | "call" | "raise";
  /** Chips this side has in on this street afterwards. */
  to: number;
}

interface Decide {
  kind: "decide";
  side: Side;
  acts: Act[];
  next: Node[];
  /** What this side has put in so far, counting half of what was in the middle at the start. */
  sunk: number;
  /** Regret and played share for each action and hand, one action after another. */
  regret: Float32Array;
  played: Float32Array;
}
interface Fold { kind: "fold"; side: Side; won: number; lost: number }
/** Cards are turned up. Before the river, nobody has chips left to bet. */
interface Show { kind: "show"; stake: number; rake: number; order?: Order }
/** `share` is how much each card counts for. Together they stand for every card still to come. */
interface Deal { kind: "deal"; cards: Card[]; share: number[]; next: Node[] }
type Node = Decide | Fold | Show | Deal;

/** One side's hands, in a fixed order. */
interface Hands { ids: Int16Array; a: Uint8Array; b: Uint8Array; weight: Float64Array; n: number }

export interface Choice {
  act: Act;
  /** How often balanced play takes this action with this hand. */
  share: number;
  /** Average chips won from here on when played well afterwards, compared with folding (0). */
  ev: number;
}

const handsOf = (w: Weights, board: readonly Card[]): Hands => {
  const ids: number[] = [];
  const top = w.reduce((a, x) => Math.max(a, x), 0);
  // Hands that are nearly impossible slow the work down and change nothing.
  for (let i = 0; i < 1326; i++) if (w[i] > top * 0.005 && !board.includes(ALL_COMBOS[i][0]) && !board.includes(ALL_COMBOS[i][1])) ids.push(i);
  return {
    ids: Int16Array.from(ids), a: Uint8Array.from(ids, (i) => ALL_COMBOS[i][0]), b: Uint8Array.from(ids, (i) => ALL_COMBOS[i][1]),
    weight: Float64Array.from(ids, (i) => w[i] / top), n: ids.length,
  };
};

/** The order of both sides' hands on a finished board, weakest first. */
interface Order { score: Int32Array[]; by: Int16Array[] }

export class Solution {
  readonly hands: [Hands, Hands];
  readonly root: Decide;
  /** Where each hand sits in the other side's list, or -1. */
  private readonly twins: [Int16Array, Int16Array];
  private readonly orders = new Map<number, Order>();
  private readonly edge = new Map<number, Float32Array>();
  private readonly spreads = new Map<string, { cards: Card[]; share: number[] }>();
  private readonly pool: Float64Array[] = [];
  private used = 0;
  /** Scratch space: weight held on each card. */
  private readonly tally = new Float64Array(52);
  private round = 0;

  constructor(readonly problem: Problem, private readonly rng: Rng | null = null, private readonly dealt = Infinity) {
    const { board, ranges, facing } = problem;
    this.hands = [handsOf(ranges[0], board), handsOf(ranges[1], board)];
    if (!this.hands[0].n || !this.hands[1].n) throw new Error("A side has no possible hands");
    const [x, y] = this.hands;
    this.twins = [x.ids.map((id) => y.ids.indexOf(id)), y.ids.map((id) => x.ids.indexOf(id))];
    const first = facing ?? { toAct: 0 as Side, bets: [0, 0] as [number, number], raises: 0 };
    this.root = this.decide(board, problem.pot, problem.stack, first.toAct, first.bets, first.raises, false) as Decide;
  }

  // ---------------------------------------------------------------- the betting tree

  /** `bets` are this street's chips, `stack` what each side had when it began. */
  private decide(board: readonly Card[], pot: number, stack: number, side: Side, bets: [number, number], raises: number, checked: boolean): Node {
    const { menu } = this.problem;
    const other = (1 - side) as Side;
    const owes = Math.min(bets[other], stack) - bets[side];
    const acts: Act[] = [];
    const next: Node[] = [];
    const put = (to: number): [number, number] => (side === 0 ? [to, bets[1]] : [bets[0], to]);
    const won = (chips: number) => chips - this.rakeOn(chips * 2);

    if (owes > 0) {
      acts.push({ type: "fold", to: bets[side] });
      next.push({ kind: "fold", side, lost: pot / 2 + bets[side], won: won(pot / 2 + bets[side]) });
      acts.push({ type: "call", to: bets[other] });
      next.push(this.close(board, pot + 2 * bets[other], stack - bets[other]));
    } else {
      acts.push({ type: "check", to: bets[side] });
      next.push(checked || side === 1 ? this.close(board, pot + 2 * bets[side], stack - bets[side]) : this.decide(board, pot, stack, other, bets, raises, true));
    }
    const waits = menu.lead === false && side === 0 && !owes && board.length === this.problem.board.length;
    if (raises < menu.most && bets[other] < stack && !waits) {
      const base = pot + 2 * bets[other];
      const sizes = owes > 0 || raises ? menu.raises : menu.bets[board.length - 3];
      const tos = new Set<number>();
      for (const f of sizes) {
        const to = bets[other] + f * base;
        // Leaving a sliver behind is the same decision as going all in.
        tos.add(to > stack - 0.15 * (pot + 2 * to) ? stack : to);
      }
      for (const to of [...tos].sort((x, y) => x - y)) {
        acts.push({ type: "raise", to });
        next.push(this.decide(board, pot, stack, other, put(to), raises + 1, false));
      }
    }
    const size = acts.length * this.hands[side].n;
    return { kind: "decide", side, acts, next, sunk: pot / 2 + bets[side], regret: new Float32Array(size), played: new Float32Array(size) };
  }

  private rakeOn(total: number): number {
    const { rake } = this.problem;
    return rake ? Math.min(rake.cap, total * rake.percent) : 0;
  }

  /** The betting on this street is over. */
  private close(board: readonly Card[], pot: number, stack: number): Node {
    if (board.length === 5 || stack <= 0) return { kind: "show", stake: pot / 2, rake: this.rakeOn(pot) };
    const { cards, share } = this.spread(board);
    return { kind: "deal", cards, share, next: cards.map((c) => this.decide([...board, c], pot, stack, 0, [0, 0], 0, false)) };
  }

  /**
   * A spread of the cards to come: ranks and suits as even as possible, then weighed so that each
   * suit and rank counts for as much as it does in the whole deck, and so does each kind of hand
   * that `hole` can make. Every line of betting gets the same cards, so that options are compared fairly.
   */
  private spread(board: readonly Card[]): { cards: Card[]; share: number[] } {
    const key = board.join(" ");
    const known = this.spreads.get(key);
    if (known) return known;
    const { hole } = this.problem;
    const all = deckWithout(board);
    let cards = all;
    let share = all.map(() => 1 / all.length);
    if (all.length > this.dealt) {
      const ranks = new Array<number>(13).fill(0);
      const suits = new Array<number>(4).fill(0);
      const left = shuffle(this.rng!, [...all]);
      const makes = new Map(all.map((c) => [c, !hole || hole.includes(c) ? -1 : categoryOf(evaluate([...hole, ...board, c]))]));
      const made = new Map<number, number>();
      cards = [];
      while (cards.length < this.dealt) {
        let at = 0;
        const cost = (c: Card) => (made.has(makes.get(c)!) ? 1000 : 0) + ranks[rankOf(c)] * 100 + suits[suitOf(c)];
        for (let i = 1; i < left.length; i++) if (cost(left[i]) < cost(left[at])) at = i;
        const [c] = left.splice(at, 1);
        ranks[rankOf(c)]++;
        suits[suitOf(c)]++;
        made.set(makes.get(c)!, 1);
        cards.push(c);
      }
      share = cards.map(() => 1 / this.dealt);
      const level = (of: (c: Card) => number) => {
        const real = new Map<number, number>();
        const now = new Map<number, number>();
        for (const c of all) real.set(of(c), (real.get(of(c)) ?? 0) + 1 / all.length);
        cards.forEach((c, i) => now.set(of(c), (now.get(of(c)) ?? 0) + share[i]));
        share = share.map((x, i) => (x * real.get(of(cards[i]))!) / now.get(of(cards[i]))!);
      };
      for (let i = 0; i < 20; i++) {
        level(rankOf);
        level(suitOf);
        level((c) => makes.get(c)!);
      }
      const sum = share.reduce((a, x) => a + x, 0);
      share = share.map((x) => x / sum);
    }
    const spread = { cards, share };
    this.spreads.set(key, spread);
    return spread;
  }

  // ---------------------------------------------------------------- showdowns

  private orderOn(board: readonly Card[]): Order {
    const key = board.slice(this.problem.board.length).reduce((k, c) => k * 52 + c + 1, 0);
    const known = this.orders.get(key);
    if (known) return known;
    const cards = [0, 0, ...board];
    const score = this.hands.map((h) => {
      const out = new Int32Array(h.n);
      for (let i = 0; i < h.n; i++) {
        cards[0] = h.a[i];
        cards[1] = h.b[i];
        out[i] = board.includes(h.a[i]) || board.includes(h.b[i]) ? -1 : evaluate(cards);
      }
      return out;
    });
    const by = score.map((s) => Int16Array.from([...s.keys()].filter((i) => s[i] >= 0).sort((x, y) => s[x] - s[y])));
    const order = { score, by };
    this.orders.set(key, order);
    return order;
  }

  /** Chips won by each of `me`'s hands at the showdown against the other side's remaining hands. */
  private showdown(me: Side, board: readonly Card[], node: Show, theirs: Float64Array, out: Float64Array): void {
    if (board.length < 5) return this.allIn(me, board, node, theirs, out);
    const mine = this.hands[me];
    const foe = this.hands[1 - me];
    const { score, by } = (node.order ??= this.orderOn(board));
    const ms = score[me];
    const fs = score[1 - me];
    const mb = by[me];
    const fb = by[1 - me];
    const cards = this.tally.fill(0);
    const win = node.stake - node.rake;
    out.fill(0);
    let sum = 0;
    for (let i = 0, j = 0; i < mb.length; i++) {
      const h = mb[i];
      for (; j < fb.length && fs[fb[j]] < ms[h]; j++) {
        const f = fb[j];
        sum += theirs[f];
        cards[foe.a[f]] += theirs[f];
        cards[foe.b[f]] += theirs[f];
      }
      out[h] = win * (sum - cards[mine.a[h]] - cards[mine.b[h]]);
    }
    cards.fill(0);
    sum = 0;
    for (let i = mb.length - 1, j = fb.length - 1; i >= 0; i--) {
      const h = mb[i];
      for (; j >= 0 && fs[fb[j]] > ms[h]; j--) {
        const f = fb[j];
        sum += theirs[f];
        cards[foe.a[f]] += theirs[f];
        cards[foe.b[f]] += theirs[f];
      }
      out[h] -= node.stake * (sum - cards[mine.a[h]] - cards[mine.b[h]]);
    }
  }

  /** Nobody can bet any more, so only the average over the cards to come matters. */
  private allIn(me: Side, board: readonly Card[], node: Show, theirs: Float64Array, out: Float64Array): void {
    const n0 = this.hands[0].n;
    const n1 = this.hands[1].n;
    const edge = this.edgeOn(board);
    const [n, m] = me === 0 ? [n0, n1] : [n1, n0];
    for (let i = 0; i < n; i++) {
      let v = 0;
      for (let j = 0; j < m; j++) {
        const at = (me === 0 ? i * n1 + j : j * n1 + i) * 2;
        const w = edge[at + me];
        v += theirs[j] * (w * (node.stake - node.rake) - edge[at + 1 - me] * node.stake);
      }
      out[i] = v;
    }
  }

  /** For every pair of hands, how often each side wins over all the cards to come. Zero when they share a card. */
  private edgeOn(board: readonly Card[]): Float32Array {
    const key = board.slice(this.problem.board.length).reduce((k, c) => k * 52 + c + 1, 0);
    const known = this.edge.get(key);
    if (known) return known;
    const [x, y] = this.hands;
    const edge = new Float32Array(x.n * y.n * 2);
    const rest = deckWithout(board);
    const ends: Card[][] = board.length === 4 ? rest.map((c) => [c]) : rest.flatMap((c, i) => rest.slice(i + 1).map((d) => [c, d]));
    for (const end of ends) {
      const { score } = this.orderOn([...board, ...end]);
      for (let i = 0; i < x.n; i++) {
        const s = score[0][i];
        if (s < 0) continue;
        for (let j = 0, at = i * y.n * 2; j < y.n; j++, at += 2) {
          const t = score[1][j];
          if (t < 0) continue;
          if (s > t) edge[at]++;
          else if (s < t) edge[at + 1]++;
        }
      }
    }
    const runs = board.length === 4 ? 44 : (45 * 44) / 2;
    for (let i = 0; i < x.n; i++) {
      for (let j = 0; j < y.n; j++) {
        const at = (i * y.n + j) * 2;
        const clash = x.a[i] === y.a[j] || x.a[i] === y.b[j] || x.b[i] === y.a[j] || x.b[i] === y.b[j];
        edge[at] = clash ? 0 : edge[at] / runs;
        edge[at + 1] = clash ? 0 : edge[at + 1] / runs;
      }
    }
    this.edge.set(key, edge);
    return edge;
  }

  private folded(me: Side, node: Fold, theirs: Float64Array, out: Float64Array): void {
    this.against(me, theirs, out);
    const chips = node.side === me ? -node.lost : node.won;
    for (let i = 0; i < this.hands[me].n; i++) out[i] *= chips;
  }

  /** How much of the other side's range is possible against each of `me`'s hands. */
  private against(me: Side, theirs: Float64Array, out: Float64Array = new Float64Array(this.hands[me].n)): Float64Array {
    const mine = this.hands[me];
    const foe = this.hands[1 - me];
    const cards = this.tally.fill(0);
    const twin = this.twins[me];
    let sum = 0;
    for (let j = 0; j < foe.n; j++) {
      const w = theirs[j];
      sum += w;
      cards[foe.a[j]] += w;
      cards[foe.b[j]] += w;
    }
    for (let i = 0; i < mine.n; i++) out[i] = sum - cards[mine.a[i]] - cards[mine.b[i]] + (twin[i] < 0 ? 0 : theirs[twin[i]]);
    return out;
  }

  // ---------------------------------------------------------------- learning

  private take(n: number): Float64Array {
    const at = this.used++;
    if (!this.pool[at]) this.pool[at] = new Float64Array(Math.max(this.hands[0].n, this.hands[1].n));
    const a = this.pool[at];
    a.fill(0, 0, n);
    return a;
  }

  /** What `node` plays with each hand right now ("latest"), or on average so far. */
  private policy(node: Decide, average: boolean, into: Float64Array[]): void {
    const n = this.hands[node.side].n;
    const k = node.acts.length;
    const from = average ? node.played : node.regret;
    for (let i = 0; i < n; i++) {
      let sum = 0;
      for (let a = 0; a < k; a++) sum += Math.max(0, from[a * n + i]);
      for (let a = 0; a < k; a++) into[a][i] = sum > 0 ? Math.max(0, from[a * n + i]) / sum : 1 / k;
    }
  }

  /**
   * Chips won by each of `me`'s hands from `node` on, weighted by how often the
   * other side gets here. "learn" updates the strategy, "average" plays what was
   * learned, and "best" lets `me` pick the best answer to it every time.
   */
  private walk(node: Node, me: Side, board: readonly Card[], mine: Float64Array, theirs: Float64Array, out: Float64Array, mode: "learn" | "average" | "best"): void {
    if (node.kind === "fold") return this.folded(me, node, theirs, out);
    if (node.kind === "show") return this.showdown(me, board, node, theirs, out);
    const mark = this.used;
    const n = this.hands[me].n;
    if (node.kind === "deal") {
      const foe = this.hands[1 - me];
      const own = this.hands[me];
      out.fill(0, 0, n);
      const [m2, t2, v] = [this.take(n), this.take(foe.n), this.take(n)];
      for (let c = 0; c < node.cards.length; c++) {
        const card = node.cards[c];
        for (let i = 0; i < n; i++) m2[i] = own.a[i] === card || own.b[i] === card ? 0 : mine[i];
        for (let i = 0; i < foe.n; i++) t2[i] = foe.a[i] === card || foe.b[i] === card ? 0 : theirs[i];
        this.walk(node.next[c], me, [...board, card], m2, t2, v, mode);
        for (let i = 0; i < n; i++) if (own.a[i] !== card && own.b[i] !== card) out[i] += v[i] * node.share[c];
      }
      // Four cards are in the players' hands, so each remaining card comes this often.
      const scale = (52 - board.length) / (48 - board.length);
      for (let i = 0; i < n; i++) out[i] *= scale;
      this.used = mark;
      return;
    }
    const k = node.acts.length;
    const size = this.hands[node.side].n;
    const plan = node.acts.map(() => this.take(size));
    this.policy(node, mode !== "learn", plan);
    if (node.side === me) {
      const values = node.acts.map(() => this.take(n));
      const next = this.take(n);
      for (let a = 0; a < k; a++) {
        for (let i = 0; i < n; i++) next[i] = mine[i] * plan[a][i];
        this.walk(node.next[a], me, board, next, theirs, values[a], mode);
      }
      for (let i = 0; i < n; i++) {
        let v = mode === "best" ? -Infinity : 0;
        for (let a = 0; a < k; a++) v = mode === "best" ? Math.max(v, values[a][i]) : v + plan[a][i] * values[a][i];
        out[i] = v;
      }
      if (mode === "learn") {
        // Early rounds are poor guesses, so what they taught is gradually forgotten.
        const t = this.round;
        const good = t ** 1.5 / (t ** 1.5 + 1);
        const fade = (t / (t + 1)) ** 2;
        for (let a = 0; a < k; a++) {
          for (let i = 0, at = a * n; i < n; i++, at++) {
            const r = node.regret[at];
            node.regret[at] = r * (r > 0 ? good : 0.5) + values[a][i] - out[i];
            node.played[at] = node.played[at] * fade + mine[i] * plan[a][i];
          }
        }
      }
    } else {
      out.fill(0, 0, n);
      const [next, v] = [this.take(size), this.take(n)];
      for (let a = 0; a < k; a++) {
        for (let i = 0; i < size; i++) next[i] = theirs[i] * plan[a][i];
        this.walk(node.next[a], me, board, mine, next, v, mode);
        for (let i = 0; i < n; i++) out[i] += v[i];
      }
    }
    this.used = mark;
  }

  /** Improves the answer. Each round both sides adjust once. */
  run(rounds: number): this {
    const { board } = this.problem;
    const [x, y] = this.hands;
    const out = new Float64Array(Math.max(x.n, y.n));
    for (let r = 0; r < rounds; r++) {
      this.round++;
      this.walk(this.root, 0, board, x.weight, y.weight, out, "learn");
      this.walk(this.root, 1, board, y.weight, x.weight, out, "learn");
    }
    return this;
  }

  private total(me: Side, mode: "average" | "best"): number {
    const mine = this.hands[me];
    const foe = this.hands[1 - me];
    const out = new Float64Array(Math.max(mine.n, foe.n));
    this.walk(this.root, me, this.problem.board, mine.weight, foe.weight, out, mode);
    const against = this.against(me, foe.weight);
    let sum = 0;
    let all = 0;
    for (let i = 0; i < mine.n; i++) {
      sum += mine.weight[i] * out[i];
      all += mine.weight[i] * against[i];
    }
    return sum / all;
  }

  /** The most either side could still gain by changing its play, as a share of the pot. Near 0 is balanced. */
  get gain(): number {
    const gains = ([0, 1] as const).map((s) => this.total(s, "best") - this.total(s, "average"));
    return Math.max(...gains) / this.problem.pot;
  }

  // ---------------------------------------------------------------- reading the answer

  /** Follows actions from the start. Cards to come are given as `{ card }`. */
  at(path: readonly (number | { card: Card })[]): { node: Decide; board: Card[]; reach: [Float64Array, Float64Array] } {
    let node: Node = this.root;
    const board = [...this.problem.board];
    const reach: [Float64Array, Float64Array] = [this.hands[0].weight.slice(), this.hands[1].weight.slice()];
    for (const step of path) {
      if (typeof step === "number") {
        const d = node as Decide;
        const plan = d.acts.map(() => new Float64Array(this.hands[d.side].n));
        this.policy(d, true, plan);
        reach[d.side] = reach[d.side].map((r, i) => r * plan[step][i]);
        node = d.next[step];
      } else {
        const deal = node as Deal;
        const c = deal.cards.indexOf(step.card);
        if (c < 0) throw new Error("That card wasn’t dealt");
        for (const s of [0, 1] as const) reach[s] = reach[s].map((r, i) => (this.hands[s].a[i] === step.card || this.hands[s].b[i] === step.card ? 0 : r));
        board.push(step.card);
        node = deal.next[c];
      }
    }
    return { node: node as Decide, board, reach };
  }

  /** How often each action is taken at a decision, over the whole range that gets there. */
  shares(path: readonly (number | { card: Card })[] = []): { act: Act; share: number }[] {
    const { node, reach } = this.at(path);
    const plan = node.acts.map(() => new Float64Array(this.hands[node.side].n));
    this.policy(node, true, plan);
    const against = this.against(node.side, reach[1 - node.side]);
    const mine = reach[node.side];
    let all = 0;
    const sums = node.acts.map(() => 0);
    for (let i = 0; i < mine.length; i++) {
      all += mine[i] * against[i];
      for (let a = 0; a < sums.length; a++) sums[a] += mine[i] * against[i] * plan[a][i];
    }
    return node.acts.map((act, a) => ({ act, share: all ? sums[a] / all : 0 }));
  }

  /** How often each hand gets to a decision, and how often it then takes each action. */
  plan(path: readonly (number | { card: Card })[] = []): { id: number; weight: number; shares: number[] }[] {
    const { node, reach } = this.at(path);
    const { ids, n } = this.hands[node.side];
    const plan = node.acts.map(() => new Float64Array(n));
    this.policy(node, true, plan);
    return Array.from({ length: n }, (_, i) => ({ id: ids[i], weight: reach[node.side][i], shares: plan.map((p) => p[i]) }));
  }

  /** Balanced play for every hand at a decision: how often each action, and what each is worth. */
  choices(path: readonly (number | { card: Card })[] = []): Map<number, Choice[]> {
    const { node, board, reach } = this.at(path);
    const me = node.side;
    const { ids, n } = this.hands[me];
    const plan = node.acts.map(() => new Float64Array(n));
    this.policy(node, true, plan);
    const against = this.against(me, reach[1 - me]);
    const values = node.next.map((next) => {
      const out = new Float64Array(Math.max(this.hands[0].n, this.hands[1].n));
      // "best", because a hand that never takes this option hasn't learned how to play on after it.
      this.walk(next, me, board, reach[me], reach[1 - me], out, "best");
      return out;
    });
    const map = new Map<number, Choice[]>();
    for (let i = 0; i < n; i++) {
      if (against[i] < 1e-6) continue;
      map.set(ids[i], node.acts.map((act, a) => ({ act, share: plan[a][i], ev: values[a][i] / against[i] + node.sunk })));
    }
    return map;
  }
}

export const solve = (p: Problem, rounds = 200): Solution => new Solution(p).run(rounds);
