/** Questions about a hand on the table, for days whose skill isn't a bet or a fold. */
import { cardLabel, cardsLabel, type Card } from "@/engine/cards";
import { hitChance } from "@/engine/equity";
import { categoryOf, Category, describeHand, describeHolding, describeScore, evaluate } from "@/engine/evaluate";
import { ALL_COMBOS, comboIndex, handClass } from "@/engine/ranges";
import { pick, randomInt, seededRng, shuffle, type Rng } from "@/engine/rng";
import {
  act, boardOf, dealHand, legalActions, liveSeats, POSITION_NAMES, positionOf, potOf, sidePots, startHand, STREET_NAMES, type HandState, type Position,
} from "@/engine/table";
import { tieBreak } from "@/drills/generate";
import type { Question } from "@/drills/question";
import { viewOf, type TableView } from "@/game/protocol";
import { HERO } from "@/game/session";
import { BIG_BLIND, BUY_IN, SMALL_BLIND } from "@/game/stakes";
import { decide } from "@/opponents/decide";
import { levelById, type LevelId } from "@/opponents/levels";
import { createStyled, createTable, STYLE_NAMES, type Opponent, type Style } from "@/opponents/profile";
import { analyse } from "@/strategy/ev";
import { boardProfile, drawOuts, textureOf, textureWord } from "@/strategy/board";
import { HAND_PERCENTILE } from "@/strategy/hands";
import { TableRead } from "@/strategy/read";
import { findSpot, type Spot, type SpotFilter } from "./finder";
import { groupOf } from "./taught";

export interface Quiz {
  view: TableView;
  question: Question;
}

const usd = (x: number) => `$${x}`;
const pct = (x: number) => `${Math.round(x * 100)}%`;

/** A table of computer players only, with one of them in the learner's chair. */
function playAlong(rng: Rng, level: LevelId, visit: (s: HandState, names: string[], read: TableRead) => Quiz | null, stacks?: () => number[]): Quiz {
  for (let n = 0; n < 6000; n++) {
    const l = levelById(level);
    const table: Opponent[] = createTable(rng, l, 9);
    const names = table.map((o, i) => (i === HERO ? "You" : o.name));
    const s = startHand(dealHand(rng, {
      stacks: stacks?.() ?? Array<number>(9).fill(BUY_IN), button: randomInt(rng, 9), smallBlind: SMALL_BLIND, bigBlind: BIG_BLIND, rake: null,
    }));
    const read = new TableRead(table.map(() => l.typical));
    for (;;) {
      const quiz = visit(s, names, read);
      if (quiz) return quiz;
      if (s.done) break;
      const a = decide(s, table[s.toAct].traits, read, rng, 40);
      read.observe(s, a);
      act(s, a);
    }
  }
  throw new Error("Couldn’t find a suitable hand");
}

/** The table without the buttons, since there's a question to answer instead. */
const still = (v: TableView): TableView => ({ ...v, legal: null, done: false, showdown: false, seats: v.seats.map((s) => ({ ...s, won: 0 })) });

function choicesFrom(rng: Rng, right: number, wrong: number[], show: (n: number) => string) {
  const others = [...new Set(wrong.filter((x) => x > 0).map(Math.round))].filter((x) => show(x) !== show(right));
  const values = [right, ...shuffle(rng, others).slice(0, 3)].sort((a, b) => a - b);
  return { choices: values.map(show), answer: values.indexOf(right) };
}

// ---------------------------------------------------------------- day 2: who won?

export function whoWonQuiz(rng: Rng): Quiz {
  const wantSameKind = rng() < 0.55;
  return playAlong(rng, 1, (s, names) => {
    if (!s.done || !s.showdown) return null;
    const live = liveSeats(s);
    if (live.length < 2 || live.length > 4) return null;
    const board = s.setup.runout;
    const scores = live.map((i) => evaluate([...s.setup.holes[i], ...board]));
    const best = Math.max(...scores);
    const top = [...scores].sort((a, b) => b - a);
    const same = categoryOf(top[0]) === categoryOf(top[1]);
    if (same !== wantSameKind) return null;
    const winners = live.filter((_, k) => scores[k] === best);
    const view = still(viewOf(s, names, HERO, "showdown"));
    const answer = winners.length > 1 ? live.length : live.indexOf(winners[0]);
    return {
      view: { ...view, seats: view.seats.map((x) => ({ ...x, last: null })) },
      question: {
        text: "The betting is over and the cards are up. Who wins the pot?",
        choices: [...live.map((i) => names[i]), "Split pot"], answer,
        explain: `${live.map((i, k) => `${names[i]} ${names[i] === "You" ? "have" : "has"} ${describeScore(scores[k])}.`).join(" ")}${winners.length > 1 ? " The best hands are equal, so the pot is split." : same ? tieBreak(scores) : ""}`,
      },
    };
  });
}

// ---------------------------------------------------------------- day 3: the money

export function moneyQuiz(rng: Rng): Quiz {
  const kind = pick(rng, ["pot", "pot", "call", "raise", "side"] as const);
  const skip = randomInt(rng, 3);
  let seen = 0;
  const stacks = kind === "side" ? () => Array.from({ length: 9 }, () => (rng() < 0.4 ? 15 + randomInt(rng, 40) : 200)) : undefined;
  return playAlong(rng, kind === "side" ? 2 : 3, (s, names) => {
    if (s.done || s.toAct < 0) return null;
    const legal = legalActions(s);
    const pot = potOf(s);
    const mover = names[s.toAct];
    const your = mover === "You";
    if (kind === "pot") {
      if (s.street === 0 || pot < 15 || s.players.every((p) => p.bet === 0)) return null;
      if (seen++ < skip) return null;
      const bets = s.players.reduce((a, p) => a + p.bet, 0);
      return {
        view: still(viewOf(s, names, HERO)),
        question: {
          text: "How much is in the pot altogether, counting the bets in front of players?",
          ...choicesFrom(rng, pot, [pot - bets, pot + bets, pot + s.currentBet, pot - s.currentBet, Math.round(pot * 1.3)], usd),
          explain: `There was ${usd(pot - bets)} in the middle from earlier betting, and ${usd(bets)} is in front of players now. That makes ${usd(pot)}.`,
        },
      };
    }
    if (kind === "call") {
      const p = s.players[s.toAct];
      // The interesting case is someone who already has part of the bet in.
      if (legal.canCheck || p.bet === 0 || legal.callAmount === p.stack) return null;
      return {
        view: still(viewOf(s, names, HERO)),
        question: {
          text: `It’s ${your ? "your" : `${mover}’s`} turn. How much more does ${your ? "it cost you" : `${mover} have to pay`} to call?`,
          ...choicesFrom(rng, legal.callAmount, [s.currentBet, s.currentBet + p.bet, legal.callAmount + 2, p.bet, legal.callAmount * 2], usd),
          explain: `The bet is ${usd(s.currentBet)}, and ${your ? "you already have" : `${mover} already has`} ${usd(p.bet)} in on this round. The difference is ${usd(legal.callAmount)}.`,
        },
      };
    }
    if (kind === "raise") {
      if (legal.canCheck || !legal.canRaise || legal.minTo >= legal.maxTo || s.currentBet <= BIG_BLIND) return null;
      return {
        view: still(viewOf(s, names, HERO)),
        question: {
          text: `It’s ${your ? "your" : `${mover}’s`} turn. What’s the smallest total ${your ? "you" : mover} can raise to?`,
          ...choicesFrom(rng, legal.minTo, [s.currentBet + 2, s.currentBet + 1, s.currentBet * 2 + 2, legal.minTo + s.currentBet, s.currentBet * 3], usd),
          explain: `The bet stands at ${usd(s.currentBet)}, and the last bet or raise was for ${usd(s.lastRaise)}. A raise has to be at least that much again: ${usd(s.currentBet)} + ${usd(s.lastRaise)} = ${usd(legal.minTo)}.`,
        },
      };
    }
    // Side pots: someone is all in for less than others have put in.
    const live = liveSeats(s);
    const short = live.filter((i) => s.players[i].allIn && s.players[i].bet === 0).sort((a, b) => s.players[a].committed - s.players[b].committed)[0];
    if (short === undefined || live.length < 3) return null;
    const pots = sidePots(s.players);
    if (pots.length < 2) return null;
    const main = pots.filter((p) => p.eligible.includes(short)).reduce((a, p) => a + p.amount, 0);
    if (main === pot) return null;
    const c = s.players[short].committed;
    const who = names[short];
    return {
      view: still(viewOf(s, names, HERO)),
      question: {
        text: `${who === "You" ? "You are" : `${who} is`} all in and put in ${usd(c)} during the whole hand. The pot is ${usd(pot)}. What’s the most ${who === "You" ? "you" : who} can win?`,
        lines: [`Paid in during the whole hand: ${s.players.flatMap((p, i) => (p.committed ? [`${names[i]} ${usd(p.committed)}${p.folded ? " (folded)" : ""}`] : [])).join(", ")}.`],
        ...choicesFrom(rng, main, [pot, c * 2, Math.round(main * 0.7), Math.round((pot + main) / 2), c * live.length], usd),
        explain: `An all-in player can win only what they matched from each opponent. Count up to ${usd(c)} from everyone, including players who folded. That makes a main pot of ${usd(main)}. The other ${usd(pot - main)} is a side pot for the rest.`,
      },
    };
  }, stacks);
}

// ---------------------------------------------------------------- day 4: seats and order

const POSITIONS: Position[] = ["UTG", "UTG+1", "UTG+2", "LJ", "HJ", "CO", "BTN", "SB", "BB"];

export function seatQuiz(rng: Rng): Quiz {
  const kind = pick(rng, ["name", "last", "first", "behind", "versus"] as const);
  return playAlong(rng, 2, (s, names) => {
    if (s.done) return null;
    const n = s.players.length;
    const pos = (i: number) => positionOf(i, s.setup.button, n);
    const order = (i: number) => (i - s.setup.button - 1 + n) % n;
    const live = liveSeats(s).sort((a, b) => order(a) - order(b));
    // Hide the seat labels: finding your place from the dealer button is the skill.
    const view = still(viewOf(s, names, HERO));
    const bare: TableView = { ...view, hideSeats: true };
    if (kind === "name") {
      if (s.street !== 0 || s.toAct !== HERO) return null;
      const right = POSITIONS.indexOf(pos(HERO));
      const near = [right - 2, right - 1, right + 1, right + 2, (right + 4) % 9].map((x) => (x + 9) % 9);
      const options = shuffle(rng, [right, ...shuffle(rng, [...new Set(near)]).slice(0, 3)]).sort((a, b) => a - b);
      return {
        view: bare,
        question: {
          text: "Find the dealer button. Which seat are you in?", choices: options.map((x) => POSITION_NAMES[POSITIONS[x]]), answer: options.indexOf(right),
          explain: `Counting clockwise from the button: small blind, big blind, under the gun, and so on. You’re in the ${POSITION_NAMES[pos(HERO)]}.`.replace("in the under the gun", "under the gun"),
        },
      };
    }
    if (kind === "behind") {
      if (s.street !== 0 || s.toAct !== HERO || raised(s)) return null;
      const behind = s.players.filter((p, i) => i !== HERO && !p.folded && p.needsToAct).length;
      return {
        view: bare,
        question: {
          text: "Nobody has raised and it’s your turn. How many players act after you before the flop?", ...choicesFrom(rng, behind, [behind + 1, behind - 1, behind + 2, behind + 3, 8, 2], String),
          explain: `Everyone clockwise from you up to and including the big blind still has to act. That’s ${behind}.`,
        },
      };
    }
    if (s.street !== 0 || live.length < 3 || live.length > 5 || s.players.some((p, i) => !p.folded && p.needsToAct && i !== s.toAct)) return null;
    if (kind === "versus") {
      if (!live.includes(HERO)) return null;
      const other = pick(rng, live.filter((i) => i !== HERO));
      const mine = order(HERO) > order(other);
      return {
        view: bare,
        question: {
          text: `Say you and ${names[other]} both see the flop. Who has position?`, choices: ["You do", `${names[other]} does`], answer: mine ? 0 : 1,
          explain: `After the flop, play starts to the left of the button and goes clockwise. ${mine ? "You act" : `${names[other]} acts`} later, so ${mine ? "you have" : `${names[other]} has`} position on every street.`,
        },
      };
    }
    const target = kind === "last" ? live[live.length - 1] : live[0];
    return {
      view: bare,
      question: {
        text: `These players are seeing the flop. Who acts ${kind} on the flop, turn and river?`, choices: live.map((i) => names[i]).sort(), answer: live.map((i) => names[i]).sort().indexOf(names[target]),
        explain: `Start at the seat left of the dealer button and go clockwise, skipping anyone who folded. ${names[target]} ${names[target] === "You" ? "come" : "comes"} ${kind}.`,
      },
    };
  });
}
const raised = (s: HandState) => s.events.some((e) => e.type === "action" && e.action === "raise");

// ---------------------------------------------------------------- day 9: outs

const holdsDraw = (hole: readonly Card[], board: readonly Card[], cards: 3 | 4) => {
  const seen = board.slice(0, cards);
  return drawOuts(hole, seen) > 0 && categoryOf(evaluate([...hole, ...seen])) <= Category.Pair;
};

export function outsQuiz(rng: Rng): Quiz {
  const street = rng() < 0.55 ? 1 : 2;
  const cards = street === 1 ? 3 : 4;
  const outsWanted = pick(rng, [4, 8, 9, 9, 12, 15]);
  const spot = findSpot({
    level: 2, street, cards: (h, b) => holdsDraw(h, b, cards) && drawOuts(h, b.slice(0, cards)) === outsWanted, at: () => true, clear: -1,
  }, rng);
  const s = spot.hand;
  const hole = s.setup.holes[HERO];
  const board = boardOf(s);
  const outs = drawOuts(hole, board);
  const view = still(viewOf(s, spot.names, HERO));
  const named: Record<number, string> = { 4: "a straight draw that one rank completes", 8: "a straight draw that two ranks complete", 9: "a flush draw", 12: "a flush draw and a one-rank straight draw", 15: "a flush draw and an open-ended straight draw" };
  const what = named[outs] ?? "a draw";
  const roll = rng();
  if (roll < 0.45) {
    return { view, question: { text: "How many cards give you a straight or a flush?", ...choicesFrom(rng, outs, [4, 6, 8, 9, 12, 15, 17], String), explain: `You have ${what}: ${outs} outs.${outs > 9 ? " Cards that complete both count once." : ""}` } };
  }
  const next = roll < 0.75 || street === 2;
  const chance = hitChance(outs, 52 - 2 - board.length, next ? 1 : 2);
  return {
    view,
    question: {
      text: next ? `About how often will the ${street === 1 ? "turn" : "river"} complete your straight or flush?` : "If you see both the turn and the river, about how often will you make a straight or flush?",
      ...choicesFrom(rng, Math.round(chance * 100), [9, 17, 20, 26, 32, 35, 45, 54, 65].filter((x) => Math.abs(x - chance * 100) > 5), (x) => `${x}%`),
      explain: `You have ${what}: ${outs} outs. Times ${next ? 2 : 4} gives about ${outs * (next ? 2 : 4)}%. The exact figure is ${pct(chance)}.`,
    },
  };
}

// ---------------------------------------------------------------- day 12: the board

export function boardQuiz(rng: Rng): Quiz {
  const street = pick(rng, [1, 2, 3] as const);
  const kind = pick(rng, ["nuts", "nuts", "texture", "strength"] as const);
  const spot = findSpot({
    level: 3, street, at: () => true, clear: -1,
    cards: (h, b) => {
      const t = textureOf(b.slice(0, 3));
      if (kind === "texture") return textureWord(t) !== "medium";
      const made = categoryOf(evaluate([...h, ...b.slice(0, street + 2)]));
      return kind !== "strength" || made >= 1 || rng() < 0.2;
    },
  }, rng);
  const s = spot.hand;
  const hole = s.setup.holes[HERO];
  const board = boardOf(s);
  const view = still(viewOf(s, spot.names, HERO));
  if (kind === "texture") {
    const flop = board.slice(0, 3);
    const t = textureOf(flop);
    const wet = textureWord(t) === "wet";
    const why = wet
      ? `${t.suited >= 2 ? `${t.suited === 3 ? "Three" : "Two"} cards share a suit` : "The ranks are close together"}${t.suited >= 2 && t.wetness > 0.5 ? ", and the ranks are close together" : ""}, so many hands have a draw.`
      : `The suits are ${t.suited === 1 ? "all different" : "mixed"} and the ranks are far apart${t.paired ? ", with a pair among them" : ""}, so few hands have a draw.`;
    return { view, question: { text: `Think about the flop, ${cardsLabel(flop)}. Is it wet or dry?`, choices: ["Dry", "Wet"], answer: wet ? 1 : 0, explain: why } };
  }
  if (kind === "strength") {
    const { made } = boardProfile(board);
    const beats = made[comboIndex(hole[0], hole[1])];
    const group = beats >= 0.9 ? 0 : beats >= 0.65 && beats <= 0.82 ? 1 : beats <= 0.52 ? 2 : -1;
    if (group < 0) return boardQuiz(rng);
    return {
      view,
      question: {
        text: "How strong is your hand on this board, compared with every other hand someone could hold?",
        choices: ["Strong: it beats nine in ten or more", "Medium: it beats about three in four", "Weak: it beats about half, or fewer"], answer: group,
        explain: `You have ${describeHolding(hole, board)}. That is ahead of ${pct(beats)} of the possible hands. Against someone who keeps betting or calling, it wins less often than that.`,
      },
    };
  }
  // The best hand of each kind that anyone could hold here.
  const top = new Map<number, { score: number; cards: readonly Card[] }>();
  for (const c of ALL_COMBOS) {
    if (board.includes(c[0]) || board.includes(c[1])) continue;
    const score = evaluate([...c, ...board]);
    const k = categoryOf(score);
    if (score > (top.get(k)?.score ?? -1)) top.set(k, { score, cards: c });
  }
  const ranked = [...top.values()].sort((a, b) => b.score - a.score);
  const nuts = ranked[0];
  // The lesson says to ignore straight flushes, so don't ask about one.
  if (categoryOf(nuts.score) >= Category.StraightFlush) return boardQuiz(rng);
  const name = (x: { score: number }) => { const t = describeScore(x.score).replace(/^an? /, ""); return t[0].toUpperCase() + t.slice(1); };
  const impossible = ["Flush, ace high", "Four aces", "Straight, king high", "Full house, kings full of aces"].filter((t) => !ranked.some((x) => name(x) === t));
  const options = shuffle(rng, [name(nuts), ...ranked.slice(1, 3).map(name), pick(rng, impossible)]);
  return {
    view,
    question: {
      text: "What’s the best hand anyone could have here?", choices: options, answer: options.indexOf(name(nuts)),
      explain: `${name(nuts)}, held with ${cardsLabel(nuts.cards)}. ${nutsReason(board, categoryOf(nuts.score))}`,
    },
  };
}

function nutsReason(board: readonly Card[], category: number): string {
  if (category === Category.Quads) return "The board has a pair, so four of a kind is possible.";
  if (category === Category.Flush) return "Three cards of one suit make a flush possible, and the board isn’t paired.";
  if (category === Category.Straight) return "No flush is possible and the board isn’t paired, but three of the ranks fit into five in a row.";
  return "There’s no pair on the board and no straight or flush is possible, so three of the highest card is best.";
}

// ---------------------------------------------------------------- day 13: why are you betting?

/** The lesson's three kinds of hand, against someone whose habits are known: strong, medium, or nothing. */
export function reasonQuiz(rng: Rng): Quiz {
  const style = pick(rng, ["nit", "station"] as const);
  const want = pick(rng, ["value", "medium", "nothing"] as const);
  const bet = want === "value" || (want === "nothing" && style === "nit");
  const cards = pick(rng, [3, 4, 5] as const);
  const fits = (hole: readonly Card[], board: readonly Card[]) => {
    // On a paired board, everyone's hand has a pair in its name. That's a lesson for another day.
    if (new Set(board.map((c) => c >> 2)).size < board.length) return false;
    const g = groupOf(hole, board);
    return want === "value" ? g === "strong" || g === "very strong" : want === "medium" ? g === "middle pair" || g === "small pair" : g === "nothing" && drawOuts(hole, board) === 0;
  };
  const spot = findSpot({
    level: 3, street: (cards - 2) as 1 | 2 | 3, styles: [style], clear: 0.05, want: [bet ? "raise" : "check"],
    cards: (h, b) => fits(h, b.slice(0, cards)), at: (s) => legalActions(s).canCheck,
  }, rng);
  const s = spot.hand;
  const hand = describeHand([...s.setup.holes[HERO], ...boardOf(s)]);
  const villain = spot.names[s.players.findIndex((p, i) => i !== HERO && !p.folded)];
  const habit = style === "nit" ? "folds unless they have something" : "calls with almost anything";
  return {
    view: still(viewOf(s, spot.names, HERO)),
    question: {
      text: `${villain} is the only one left, and ${habit}. What’s your plan with ${hand}?`,
      choices: ["Bet for value", "Bet as a bluff", "Check"], answer: want === "value" ? 0 : bet ? 1 : 2,
      explain: want === "value" ? `A strong hand. Worse hands will call, so bet for value.`
        : want === "medium" ? "A medium hand. A bet folds out worse hands and gets called by better ones, so check and try to win at the showdown."
        : bet ? `Checking will rarely win this pot, and ${villain} can fold. That’s what a bluff needs.`
        : `You have nothing, and ${villain} doesn’t fold. A bluff can’t work, so check and give up.`,
    },
  };
}

// ---------------------------------------------------------------- day 24: ranges

export function rangeQuiz(rng: Rng): Quiz {
  const street = pick(rng, [1, 2, 2, 3] as const);
  for (;;) {
    const spot = findSpot({
      level: 3, street, clear: -1,
      at: (s) => s.players.filter((p) => !p.folded).length === 2 && s.events.filter((e) => e.type === "action" && e.seat !== HERO && e.action !== "fold" && !s.players[e.seat].folded).length >= 2,
    }, rng);
    const s = spot.hand;
    const seat = s.players.findIndex((p, i) => i !== HERO && !p.folded);
    const name = spot.names[seat];
    const dead = [...s.setup.holes[HERO], ...boardOf(s)];
    const w = spot.read.rangeFor(seat, dead);
    const ids = Array.from({ length: 1326 }, (_, i) => i).filter((i) => !dead.includes(ALL_COMBOS[i][0]) && !dead.includes(ALL_COMBOS[i][1]));
    const top = Math.max(...ids.map((i) => w[i]));
    const likely = ids.filter((i) => w[i] > top * 0.55 && ordinary(s, seat, ALL_COMBOS[i]));
    // Wrong answers should look playable, not absurd.
    const unlikely = ids.filter((i) => w[i] < top * 0.03 && Math.max(ALL_COMBOS[i][0] >> 2, ALL_COMBOS[i][1] >> 2) >= 5);
    if (!likely.length || unlikely.length < 40) continue;
    const kinds = new Set<string>();
    const wrong: number[] = [];
    for (const i of shuffle(rng, unlikely)) {
      const why = dropReason(spot, seat, i, name);
      // A raiser often bets once with two big cards that missed, so that's never a wrong answer.
      if (why?.includes("rarely bet") && HAND_PERCENTILE[handClass(...ALL_COMBOS[i])] < 0.2) continue;
      if (!why || (kinds.has(why) && kinds.size < 2 && wrong.length)) continue;
      kinds.add(why);
      wrong.push(i);
      if (wrong.length === 2) break;
    }
    if (wrong.length < 2) continue;
    const right = pick(rng, likely);
    const label = (i: number) => ALL_COMBOS[i].map(cardLabel).join(" ");
    const options = shuffle(rng, [right, ...wrong]);
    return {
      view: still(viewOf(s, spot.names, HERO)),
      question: {
        text: `Here’s what ${name} did. Which hand fits best?`,
        lines: storyOf(s, seat), choices: options.map(label), answer: options.indexOf(right),
        explain: `${label(right)} fits everything ${name} did. With it, ${name} has ${describeHolding(ALL_COMBOS[right], boardOf(s))}. ${wrong.map((i) => `${label(i)} ${dropReason(spot, seat, i, name)}.`).join(" ")}`,
      },
    };
  }
}

/** One line for each street: "Flop: checks, then calls $11" */
function storyOf(s: HandState, seat: number): string[] {
  const streets = STREET_NAMES.map((): string[] => []);
  for (const e of s.events) {
    if (e.type === "action" && e.seat === seat) streets[e.street].push(`${e.action}s${e.action === "check" ? "" : e.action === "call" ? ` $${e.amount}` : e.action === "bet" ? ` $${e.to}` : ` to $${e.to}`}`);
  }
  return streets.flatMap((did, i) => (did.length ? [`${STREET_NAMES[i]}: ${did.join(", then ")}`] : []));
}

/** Whether a holding fits the lesson's simple picture: big hands raise, limps are weaker, and nobody puts money in later with nothing. */
function ordinary(s: HandState, seat: number, hole: readonly Card[]): boolean {
  const strength = HAND_PERCENTILE[handClass(hole[0], hole[1])];
  const raised = s.events.some((e) => e.type === "action" && e.seat === seat && e.street === 0 && e.action === "raise");
  if (raised ? strength > 0.3 : strength < 0.05) return false;
  return s.events.every((e) => {
    if (e.type !== "action" || e.seat !== seat || e.street === 0 || e.action === "check" || e.action === "fold") return true;
    const board = s.setup.runout.slice(0, e.street + 2);
    return groupOf(hole, board) !== "nothing" || drawOuts(hole, board) >= 8;
  });
}

/** Which of a player's actions makes a holding least likely, in words. */
function dropReason(spot: Spot, seat: number, combo: number, _name: string): string | null {
  const typical = spot.read.traitsOf(seat);
  const read = new TableRead(spot.record.setup.stacks.map(() => typical));
  const s = startHand(spot.record.setup);
  let worst = 1;
  let reason: string | null = null;
  for (const a of spot.record.actions) {
    if (s.toAct === seat) {
      const before = relative(read, seat, combo);
      const street = s.street;
      const owed = s.currentBet - s.players[seat].bet;
      const board = boardOf(s);
      read.observe(s, a);
      const change = relative(read, seat, combo) / Math.max(1e-9, before);
      if (change < worst) {
        worst = change;
        const strong = street > 0 && boardProfile(board).made[combo] > 0.85;
        reason = street === 0
          ? a.type === "raise" ? "would rarely raise before the flop" : strongHand(combo) ? "would usually have raised before the flop" : "would usually have folded before the flop"
          : a.type === "raise" ? `would rarely ${owed > 0 ? "raise" : "bet"} the ${STREET_NAMES[street].toLowerCase()}`
          : owed > 0 ? strong ? `would usually have raised the ${STREET_NAMES[street].toLowerCase()}` : `would usually have folded to the ${STREET_NAMES[street].toLowerCase()} bet`
          : `would usually have bet the ${STREET_NAMES[street].toLowerCase()}`;
      }
    } else read.observe(s, a);
    act(s, a);
  }
  return worst < 0.35 ? reason : null;
}
function relative(read: TableRead, seat: number, combo: number): number {
  const w = read.ranges[seat];
  let top = 0;
  for (let i = 0; i < 1326; i++) if (w[i] > top) top = w[i];
  return w[combo] / Math.max(1e-12, top);
}
const strongHand = (combo: number) => {
  const [a, b] = ALL_COMBOS[combo].map((c) => c >> 2);
  return (a === b && a >= 8) || (a >= 11 && b >= 10);
};

// ---------------------------------------------------------------- day 25: player types

const TYPES: Style[] = ["station", "nit", "maniac", "solid"];
const TYPE_ADVICE: Record<string, string> = {
  station: "Bet your good hands bigger, and don’t bluff.", nit: "Take their blinds, and fold when they show strength.",
  maniac: "Wait for a decent hand and let them do the betting.", solid: "Stay out of big pots without a strong hand.",
};

/** Whether a record looks like its type by the lesson's own numbers: tight is up to two hands in ten, loose is five or more. */
function looksLike(style: Style, played: number, raised: number, bets: number): boolean {
  const tight = played <= 0.22;
  const loose = played >= 0.45;
  return style === "station" ? loose && raised <= 0.1 && bets <= 0.3
    : style === "nit" ? tight && raised <= played * 0.35 && bets <= 0.4
    : style === "maniac" ? loose && raised >= 0.25 && bets >= 0.4
    : played <= 0.28 && raised >= played * 0.6 && bets >= 0.35;
}

export function typeQuiz(rng: Rng): Quiz {
  const style = pick(rng, TYPES);
  const level = levelById(2);
  const table = createTable(rng, level, 8);
  const target = createStyled(rng, style, table.map((o) => o.name));
  const seats = [target, ...table];
  const names = seats.map((o) => o.name);
  let played = 0, raises = 0, bets = 0, chances = 0, hands = 0;
  const moments: string[] = [];
  let last: HandState | null = null;
  while (hands < 40) {
    const s = startHand(dealHand(rng, { stacks: Array<number>(9).fill(BUY_IN), button: hands % 9, smallBlind: SMALL_BLIND, bigBlind: BIG_BLIND, rake: null }));
    const read = new TableRead(seats.map(() => level.typical));
    let entered = false, opened = false;
    let biggest: { word: string; amount: number; street: number } | null = null;
    while (!s.done && !s.players[0].folded) {
      const a = decide(s, seats[s.toAct].traits, read, rng, 30);
      if (s.toAct === 0) {
        const owed = legalActions(s).callAmount;
        if (s.street === 0) {
          if (a.type === "call" || a.type === "raise") entered = true;
          if (a.type === "raise") opened = true;
        } else {
          chances++;
          if (a.type === "raise") bets++;
          const amount = a.type === "raise" ? a.to - s.players[0].bet : a.type === "call" ? owed : 0;
          if (amount > (biggest?.amount ?? 0)) biggest = { word: a.type === "call" ? "Called" : owed ? "Raised" : "Bet", amount, street: s.street };
        }
      }
      read.observe(s, a);
      act(s, a);
    }
    hands++;
    if (entered) played++;
    if (opened) raises++;
    if (s.done && s.showdown && !s.players[0].folded && biggest) {
      last = s;
      moments.push(`${biggest.word} $${biggest.amount} on the ${["", "flop", "turn", "river"][biggest.street]}, and showed ${describeHand([...s.setup.holes[0], ...s.setup.runout])}`);
    }
  }
  if (!looksLike(style, played / hands, raises / hands, chances ? bets / chances : 0)) return typeQuiz(rng);
  const view = last ?? startHand(dealHand(rng, { stacks: Array<number>(9).fill(BUY_IN), button: 3, smallBlind: SMALL_BLIND, bigBlind: BIG_BLIND, rake: null }));
  const labels = TYPES.map((t) => STYLE_NAMES[t]);
  const v = still(viewOf(view, names, -1, "showdown"));
  return {
    view: { ...v, seats: v.seats.map((x) => ({ ...x, last: null })) },
    question: {
      text: `You’ve watched ${target.name} for ${hands} hands. What kind of player is this?`,
      facts: [["Hands played", `${played} of ${hands}`], ["Raised preflop", `${raises} of ${hands}`], ["Bet or raised after the flop", chances ? pct(bets / chances) : "not seen"]],
      lines: shuffle(rng, moments).slice(0, 2), choices: labels, answer: TYPES.indexOf(style),
      explain: `${pct(played / hands)} of hands played is ${played / hands > 0.35 ? "a lot" : played / hands < 0.17 ? "very few" : "a sensible number"}, and ${raises > played * 0.5 ? "most of them were raises" : raises ? "few of them were raises" : "none were raises"}. ${target.name} is a ${STYLE_NAMES[style].toLowerCase()}. ${TYPE_ADVICE[style]}`,
    },
  };
}

