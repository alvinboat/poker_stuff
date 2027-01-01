import { type Card } from "@/engine/cards";
import { categoryOf, evaluate } from "@/engine/evaluate";
import { RangeSampler } from "@/engine/equity";
import { ALL_COMBOS, comboIndex } from "@/engine/ranges";
import { randomInt, type Rng } from "@/engine/rng";
import { boardOf, legalActions, potOf, type Action, type HandState } from "@/engine/table";
import { boardProfile } from "./board";
import type { Traits } from "./preflop";
import { actsBeforeRaiser, aggressionChance, answering, continueChance, hasOnlyCalled, isCrowd, standingOf, type TableRead } from "./read";

export interface Option {
  action: Action;
  /** Average dollars won from here on, compared with folding (0). */
  ev: number;
}

export interface Analysis {
  options: Option[];
  /** Chance of winning at showdown against the hands opponents could hold. */
  equity: number;
  /** Break-even equity for a call, or 0 when checking is free. */
  required: number;
  pot: number;
  toCall: number;
  /** Chance that everyone folds, for each raise in `options` (same order; 0 otherwise). */
  foldChance: number[];
  /** Chance of winning when at least one player calls, for each raise (same order; 0 otherwise). */
  calledEquity: number[];
  /** True when a call leaves no more betting. */
  final: boolean;
  opponents: number;
  /** Share of possible holdings this hand beats right now. */
  made: number;
  draw: number;
}

/** Bet sizes to weigh up, as totals for the street. `fractions` of the pot, and all in when `shove` is set and it isn't a wild overbet. */
export function candidateRaises(s: HandState, fractions = s.currentBet > 0 ? [0.5, 0.85, 1.2] : [0.33, 0.5, 0.67, 1], shove = true): number[] {
  const l = legalActions(s);
  if (!l.canRaise) return [];
  const p = s.players[s.toAct];
  const pot = potOf(s);
  const potAfterCall = pot + l.callAmount;
  const base = Math.max(s.currentBet, p.bet);
  const sizes = fractions.map((f) => Math.round(base + f * potAfterCall));
  if (shove && l.maxTo - base <= potAfterCall * 1.6) sizes.push(l.maxTo);
  const clamped = sizes.map((x) => {
    const to = Math.max(l.minTo, Math.min(l.maxTo, x));
    // Leaving a sliver behind is the same decision as going all-in.
    return l.maxTo - to < potAfterCall * 0.15 ? l.maxTo : to;
  });
  return [...new Set(clamped)].sort((a, b) => a - b);
}

/** The bet to expect after a check, as a share of the pot. */
const NEXT_BET = 0.6;

/** How often a losing hand of this kind pays off one more bet. */
const payoff = (score: number) => {
  const c = categoryOf(score);
  return c === 0 ? 0.04 : c === 1 ? 0.32 : c === 2 ? 0.55 : 0.75;
};

/** How the player making the decision is expected to answer a bet later in the hand. */
const SOUND: Traits = { skill: 0.9, looseness: 0.23, aggression: 0.6, bluff: 0.35, stickiness: 0.45 };

/**
 * Estimates the value of each option by simulation. Opponents' cards are drawn
 * from the ranges in `read`, never from their real hands. `attention` is how
 * often the player uses the up-to-date range rather than the preflop one.
 */
export function analyse(
  s: HandState,
  read: TableRead,
  samples: number,
  rng: Rng,
  opts: { raises?: number[]; attention?: number } = {},
): Analysis {
  const seat = s.toAct;
  const me = s.players[seat];
  const hole = s.setup.holes[seat];
  const board = boardOf(s);
  const legal = legalActions(s);
  const pot = potOf(s);
  const raises = opts.raises ?? candidateRaises(s);
  const attention = opts.attention ?? 1;
  const dead = [...hole, ...board];
  const n = s.players.length;
  const order = (i: number) => (i - s.setup.button - 1 + n) % n;

  const profile = board.length >= 3 ? boardProfile(board) : null;
  // How strong this player has looked so far, which decides how much a bet is believed.
  const looked = profile ? standingOf(read.rangeFor(seat, board), profile.power) : undefined;

  const rivals = s.players.flatMap((p, i) => {
    if (i === seat || p.folded) return [];
    const range = read.rangeFor(i, dead);
    const standing = profile ? standingOf(range, profile.power) : undefined;
    return [{
      seat: i,
      p,
      sampler: new RangeSampler(range),
      loose: attention < 1 ? new RangeSampler(read.loose[i]) : null,
      traits: read.traitsOf(i),
      // Facing the bet already made, and facing a bet or raise by this player.
      owes: answering(s, i, standing, read.bettor),
      asked: answering(s, i, standing, looked),
      // After a check, they can bet on this street or lead on the next one.
      bet: {
        street: (order(i) > order(seat) ? s.street : s.street + 1) as HandState["street"],
        facingBet: false, wasCalling: hasOnlyCalled(s, i), beforeRaiser: order(i) > order(seat) && actsBeforeRaiser(s, i), crowd: isCrowd(s), size: NEXT_BET,
      },
    }];
  });
  const inPosition = rivals.every((r) => order(r.seat) < order(seat));
  const myId = comboIndex(hole[0], hole[1]);
  const myPower = profile ? profile.power[myId] : 0.5;
  // Weak hands often get pushed off before showdown, more so when acting first.
  const cardsToCome = 5 - board.length;
  const realize = cardsToCome === 0 ? 1 : Math.min(1, (inPosition ? 0.96 : 0.88) + 0.25 * Math.max(0, myPower - 0.55));
  const rakeOf = (total: number) =>
    s.setup.rake && s.street > 0 ? Math.min(s.setup.rake.cap, total * s.setup.rake.percent) : 0;

  // Someone already all in can only win the main pot. Money put in beyond their stack is a side pot.
  const capped = rivals.map((r) => r.p.stack === 0);
  const cap = Math.max(-1, ...rivals.filter((_, i) => capped[i]).map((r) => r.p.committed));
  /** How much of an added `amount` goes to the side pot. */
  const beyond = (p: { committed: number }, amount: number) => (cap < 0 ? 0 : Math.max(0, p.committed + amount - cap) - Math.max(0, p.committed - cap));
  const sidePot = s.players.reduce((sum, p) => sum + beyond({ committed: 0 }, p.committed), 0);

  // What happens after a check: somebody may bet, and this hand then goes on or gives up.
  const nextBet = Math.round(NEXT_BET * pot);
  const goesOn = continueChance(myPower, NEXT_BET / (1 + 2 * NEXT_BET), Math.min(3, s.street + (inPosition ? 1 : 0)) as HandState["street"], SOUND);

  const callEv = { sum: 0 };
  const raiseSum = raises.map(() => 0);
  const foldOut = raises.map(() => 0);
  const calledWins = raises.map(() => 0);
  let equitySum = 0;
  let runs = 0;

  const used = new Uint8Array(52);
  const cards = [...hole, ...board, 0, 0, 0, 0, 0].slice(0, 7);
  const theirs = cards.slice();
  const ids = new Int16Array(rivals.length);
  const scores = new Int32Array(rivals.length);
  const luck = new Float64Array(rivals.length);
  const stays = new Uint8Array(rivals.length);

  /** Chips won (before subtracting `cost`) at showdown against the players who stayed. */
  const settle = (mine: number, total: number, side: number, behind: number, foe: (i: number) => boolean) => {
    // The best hand among everyone, and among those who can also win the side pot.
    let best = -1;
    let tied = 0;
    let open = -1;
    let openTied = 0;
    for (let i = 0; i < rivals.length; i++) {
      if (!foe(i)) continue;
      if (scores[i] > best) {
        best = scores[i];
        tied = 1;
      } else if (scores[i] === best) tied++;
      if (capped[i]) continue;
      if (scores[i] > open) {
        open = scores[i];
        openTied = 1;
      } else if (scores[i] === open) openTied++;
    }
    const share = (top: number, ties: number) => (mine > top ? 1 : mine === top ? 1 / (ties + 1) : 0);
    const prize = (1 - rakeOf(total) / Math.max(1, total)) * (share(best, tied) * (total - side) + share(open, openTied) * side);
    if (open < 0) return prize;
    // With nothing left to bet, nobody can be pushed off a hand.
    const reach = behind > 0 ? realize : 1;
    // One more bet usually goes in on later streets when a hand can pay it off.
    const later = cardsToCome > 0 && behind > 0 ? Math.min(behind, 0.55 * total) : 0;
    return prize * reach + (mine > open ? later * payoff(open) * (inPosition ? 1 : 0.8) : mine < open ? -later * payoff(mine) * 0.35 : 0);
  };

  for (let k = 0; k < samples; k++) {
    used.fill(0);
    for (const c of dead) used[c] = 1;
    let ok = true;
    for (let i = 0; i < rivals.length; i++) {
      const r = rivals[i];
      const sampler = r.loose && rng() > attention ? r.loose : r.sampler;
      let id = -1;
      for (let tries = 0; tries < 12; tries++) {
        const c = sampler.sample(rng);
        if (c < 0) break;
        if (!used[ALL_COMBOS[c][0]] && !used[ALL_COMBOS[c][1]]) {
          id = c;
          break;
        }
      }
      if (id < 0) {
        ok = false;
        break;
      }
      ids[i] = id;
      used[ALL_COMBOS[id][0]] = used[ALL_COMBOS[id][1]] = 1;
      luck[i] = rng();
    }
    if (!ok) continue;
    runs++;
    for (let i = dead.length; i < 7; i++) {
      let c = randomInt(rng, 52);
      while (used[c]) c = randomInt(rng, 52);
      used[c] = 1;
      cards[i] = theirs[i] = c;
    }
    const mine = evaluate(cards);
    let best = -1;
    let tied = 0;
    for (let i = 0; i < rivals.length; i++) {
      theirs[0] = ALL_COMBOS[ids[i]][0];
      theirs[1] = ALL_COMBOS[ids[i]][1];
      scores[i] = evaluate(theirs);
      if (scores[i] > best) {
        best = scores[i];
        tied = 1;
      } else if (scores[i] === best) tied++;
    }
    equitySum += mine > best ? 1 : mine === best ? 1 / (tied + 1) : 0;

    const powerOf = (i: number) => (profile ? profile.power[ids[i]] : 0.5);

    if (legal.canCheck && profile) {
      const behind = Math.min(me.stack, Math.max(...rivals.map((r) => r.p.stack)));
      const bettor = rivals.findIndex((r, i) => r.bet.street <= 3 && r.p.stack > 0 && rng() < aggressionChance(profile.power[ids[i]], profile.draw[ids[i]], r.traits, r.bet));
      if (bettor < 0) callEv.sum += settle(mine, pot, sidePot, behind, () => true);
      else {
        const b = Math.min(nextBet, behind, rivals[bettor].p.stack);
        const side = sidePot + beyond(me, b) + beyond(rivals[bettor].p, b);
        callEv.sum += goesOn * (settle(mine, pot + 2 * b, side, behind - b, (i) => i === bettor || capped[i]) - b);
      }
    } else {
      // Call, or check before the flop. Anyone still owing chips may fold behind us.
      let total = pot + legal.callAmount;
      let side = sidePot + beyond(me, legal.callAmount);
      let behind = 0;
      for (let i = 0; i < rivals.length; i++) {
        const q = rivals[i].p;
        const owes = Math.min(q.stack, s.currentBet - q.bet);
        stays[i] = owes <= 0 || luck[i] < continueChance(powerOf(i), owes / (total + owes), s.street, rivals[i].traits, rivals[i].owes) ? 1 : 0;
        if (stays[i]) {
          if (owes > 0) {
            total += owes;
            side += beyond(q, owes);
          }
          behind = Math.max(behind, q.stack - Math.max(0, owes));
        }
      }
      behind = Math.min(behind, me.stack - legal.callAmount);
      const any = stays.some((x) => x === 1);
      callEv.sum += (any ? settle(mine, total, side, behind, (i) => stays[i] === 1) : total - rakeOf(total)) - legal.callAmount;
    }

    for (let o = 0; o < raises.length; o++) {
      const to = raises[o];
      const cost = to - me.bet;
      let total = pot + cost;
      let side = sidePot + beyond(me, cost);
      let behind = 0;
      let anyone = false;
      let raised = false;
      for (let i = 0; i < rivals.length; i++) {
        const q = rivals[i].p;
        const owes = Math.min(q.stack, to - q.bet);
        const x = powerOf(i);
        const stay = owes <= 0 || luck[i] < continueChance(x, owes / (total + owes), s.street, rivals[i].traits, rivals[i].asked);
        stays[i] = stay ? 1 : 0;
        if (!stay || capped[i]) continue;
        anyone = true;
        if (owes > 0) {
          total += owes;
          side += beyond(q, owes);
        }
        behind = Math.max(behind, q.stack - Math.max(0, owes));
        if (x > (legal.canCheck ? 0.92 : 0.89) && q.stack > owes && luck[i] < 0.5) raised = true;
      }
      behind = Math.min(behind, me.stack - cost);
      if (!anyone) {
        foldOut[o]++;
        // Whatever nobody matched comes back, so only the pot is won, and shown down if someone is all in.
        if (cap < 0) raiseSum[o] += pot - rakeOf(pot);
        else {
          const matches = Math.max(0, cap - me.committed);
          raiseSum[o] += settle(mine, pot + matches, sidePot, 0, (i) => capped[i]) - matches;
        }
        continue;
      }
      // Chips beyond the deepest caller's stack are returned.
      let matched = 0;
      for (let i = 0; i < rivals.length; i++) if (stays[i]) matched = Math.max(matched, rivals[i].p.bet + rivals[i].p.stack);
      const refund = Math.max(0, to - Math.max(matched, s.currentBet));
      let top = -1;
      let level = 0;
      for (let i = 0; i < rivals.length; i++) {
        if (!stays[i]) continue;
        if (scores[i] > top) { top = scores[i]; level = 1; } else if (scores[i] === top) level++;
      }
      calledWins[o] += mine > top ? 1 : mine === top ? 1 / (level + 1) : 0;
      if (raised && myPower < 0.85 && behind > 0) raiseSum[o] -= cost - refund;
      else raiseSum[o] += settle(mine, total - refund, Math.max(0, side - refund), behind, (i) => stays[i] === 1) - (cost - refund);
    }
  }

  const per = runs || 1;
  // Hardly anyone bets much more than the pot, so how often that gets called is a guess. Lean against it without a great hand.
  const wild = (to: number) => (myPower > 0.93 ? 0 : 0.2 * Math.max(0, Math.min(to, Math.max(...rivals.map((r) => r.p.bet + r.p.stack))) - me.bet - 1.3 * (pot + legal.callAmount)));
  const options: Option[] = [];
  const foldChance: number[] = [];
  const calledEquity: number[] = [];
  if (!legal.canCheck) {
    options.push({ action: { type: "fold" }, ev: 0 });
    foldChance.push(0);
    calledEquity.push(0);
  }
  options.push({ action: { type: legal.canCheck ? "check" : "call" }, ev: callEv.sum / per });
  foldChance.push(0);
  calledEquity.push(0);
  raises.forEach((to, o) => {
    options.push({ action: { type: "raise", to }, ev: raiseSum[o] / per - wild(to) });
    foldChance.push(foldOut[o] / per);
    calledEquity.push(calledWins[o] / Math.max(1, per - foldOut[o]));
  });
  return {
    options,
    foldChance,
    calledEquity,
    final: cardsToCome === 0 || rivals.every((x) => x.p.allIn || x.p.stack <= s.currentBet - x.p.bet) || me.stack <= legal.callAmount,
    equity: equitySum / per,
    required: legal.canCheck ? 0 : legal.callAmount / (pot + legal.callAmount),
    pot,
    toCall: legal.callAmount,
    opponents: rivals.length,
    made: profile ? profile.made[myId] : 0,
    draw: profile ? profile.draw[myId] : 0,
  };
}
