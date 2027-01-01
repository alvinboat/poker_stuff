import { rankName, shuffledDeck, type Card } from "@/engine/cards";
import { hitChance, requiredEquity } from "@/engine/equity";
import { categoryOf, describeScore, evaluate } from "@/engine/evaluate";
import { ALL_CLASSES, dealClass, handClass } from "@/engine/ranges";
import { pick, randomInt, shuffle, type Rng } from "@/engine/rng";
import { POSITION_NAMES, type Position } from "@/engine/table";
import { OPEN, OPENING_SEATS } from "@/strategy/charts";
import { handWords } from "@/grading/explain";
import { drawOuts, textureOf } from "@/strategy/board";
import { HAND_PERCENTILE } from "@/strategy/hands";
import { isBorderline, isSpeculative, soundPlay, type PreflopSpot } from "@/strategy/preflop";
import { numberChoices } from "@/content/choices";
import type { DrillId } from "@/content/titles";
import type { Question } from "./question";

const pct = (x: number) => `${Math.round(x * 100)}%`;
const usd = (x: number) => `$${x}`;

/** Keeps dealing until `make` returns something. */
function until<T>(make: () => T | null): T {
  for (let i = 0; i < 20_000; i++) {
    const x = make();
    if (x !== null) return x;
  }
  throw new Error("Couldn’t deal a suitable hand");
}

/** Says which card settles a contest between two hands of the same kind. */
export function tieBreak(scores: number[]): string {
  const [best, next] = [...scores].sort((a, b) => b - a);
  const who = scores.length > 2 ? "The best two" : "They";
  for (let shift = 16; shift >= 0; shift -= 4) {
    const [a, b] = [(best >> shift) & 15, (next >> shift) & 15];
    if (a !== b) return ` ${who} have the same kind of hand, and the first card that differs decides it: ${rankName(a)} over ${rankName(b)}.`;
  }
  return "";
}

function whoWins(rng: Rng): Question {
  // Mostly deal contests where both players connect, since those are the hard ones.
  const wantTie = rng() < 0.12;
  const three = rng() < 0.35;
  return until(() => {
    const d = shuffledDeck(rng);
    const board = d.slice(0, 5);
    const hands = Array.from({ length: three ? 3 : 2 }, (_, i) => d.slice(5 + i * 2, 7 + i * 2));
    const scores = hands.map((h) => evaluate([...h, ...board]));
    const best = Math.max(...scores);
    const winners = scores.filter((s) => s === best).length;
    if (wantTie ? winners < 2 : winners > 1) return null;
    if (scores.filter((s) => categoryOf(s) >= 1).length < 2) return null;
    if (!wantTie && rng() < 0.6 && new Set(scores.map(categoryOf)).size > 1) return null;
    const names = ["A", "B", "C"].slice(0, hands.length);
    const choices = [...names.map((n) => `Hand ${n}`), "Split pot"];
    return {
      text: "Which hand wins?", board, hands: hands.map((cards, i) => ({ label: `Hand ${names[i]}`, cards })), choices,
      answer: winners > 1 ? names.length : scores.indexOf(best),
      explain: names.map((n, i) => `Hand ${n} has ${describeScore(scores[i])}.`).join(" ") +
        (winners > 1 ? " The best five cards are equal, so the pot is split."
          : scores.filter((s) => categoryOf(s) === categoryOf(best)).length > 1 ? tieBreak(scores) : ""),
    };
  });
}

/** A nine-handed preflop decision described without playing the hand out. */
export function makeSpot(kind: "open" | "raised" | "limped", position: Position, raiser: Position | null = null, limpers = 1): PreflopSpot {
  const blind = position === "BB" ? 1 : position === "SB" ? 0.5 : 0;
  const bet = kind === "raised" ? 4 : 1;
  return {
    kind, position, raiser, limpers: kind === "limped" ? limpers : 0, callers: 0,
    toCall: bet - blind, currentBet: bet, pot: 1.5 + (kind === "raised" ? 4 : kind === "limped" ? limpers : 0),
    stack: 100, behind: 100 - bet, canCheck: bet === blind, inPosition: kind === "raised" && position !== "SB" && position !== "BB",
  };
}

function startingHands(rng: Rng): Question {
  return until(() => {
    const roll = rng();
    const kind = roll < 0.55 ? "open" : roll < 0.85 ? "raised" : "limped";
    const seat = kind === "open" ? pick(rng, OPENING_SEATS) : pick(rng, ["LJ", "HJ", "CO", "BTN", "BB"] as const);
    const before = OPENING_SEATS.slice(0, seat === "BB" ? 8 : OPENING_SEATS.indexOf(seat));
    const raiser = kind === "raised" ? pick(rng, before) : null;
    const spot = makeSpot(kind, seat, raiser);
    const hand = pick(rng, ALL_CLASSES);
    // Hopeless hands teach little, and borderline ones have no clear answer.
    if (HAND_PERCENTILE[hand] > 0.62) return null;
    const answer = soundPlay(hand, spot);
    if ((["fold", "call", "raise"] as const).some((a) => a !== answer && isBorderline(hand, spot, a))) return null;
    const passive = spot.canCheck ? "Check" : "Call";
    const where = POSITION_NAMES[seat];
    const story =
      kind === "open" ? "Everyone before you folds."
      : kind === "raised" ? `${raiser!.startsWith("UTG") ? "The player" : "The"} ${POSITION_NAMES[raiser!]} raises to $8, and everyone else folds to you.`
      : "One player calls $2, and everyone else folds to you.";
    const right = answer === "call" ? passive.toLowerCase() : answer;
    const reason =
      answer === "raise" && isSpeculative(hand) && HAND_PERCENTILE[hand] > 0.07
        ? kind === "raised" ? "Re-raising now and then with a hand like this wins the pot at once, and it can still make something big when called."
          : "It isn’t strong yet, but few players are left, so you’ll often win the blinds. When you’re called, it can make straights, flushes or three of a kind."
      : answer === "raise" ? "It’s near the top of what you should play here, so make the pot bigger while you’re likely ahead."
      : answer === "call" ? (spot.canCheck ? "Checking is free, and the hand isn’t strong enough to raise." : "It’s good enough to see a flop but would mostly be called by better hands if you raised.")
      : kind === "open" ? (seat === "BTN" || seat === "SB" || seat === "CO" ? "Few players are left, but this hand rarely makes anything better than a weak pair." : `With ${8 - OPENING_SEATS.indexOf(seat)} players still to act, somebody often holds something better.`)
      : kind === "limped" ? "Even cheaply, it makes too many second-best hands to be worth it." : "Hands that already put money in usually beat this one.";
    return {
      text: `$1/$2. ${story} What do you do?`, hole: dealClass(hand, randomInt(rng, 12)),
      facts: [["Your seat", where]], choices: ["Fold", passive, "Raise"], answer: ["fold", "call", "raise"].indexOf(answer),
      explain: `${handWords(hand)[0].toUpperCase() + handWords(hand).slice(1)}: ${right} from the ${where}. ${reason}`.replace("from the under", "from under"),
    };
  });
}

const DRAW_NAMES: Record<number, string> = {
  4: "an inside straight draw", 8: "an open-ended straight draw", 9: "a flush draw", 12: "a flush draw plus an inside straight draw",
  15: "a flush draw plus an open-ended straight draw",
};

/** Deals a hand that is only a draw: no pair yet. */
function dealDraw(rng: Rng, boardSize: 3 | 4, wanted: readonly number[]) {
  const target = pick(rng, wanted);
  return until(() => {
    const d = shuffledDeck(rng);
    const hole = d.slice(0, 2);
    const board = d.slice(2, 2 + boardSize);
    if (drawOuts(hole, board) !== target || categoryOf(evaluate([...hole, ...board])) > 0) return null;
    return { hole, board, outs: target };
  });
}

function countOuts(rng: Rng): Question {
  const flop = rng() < 0.6;
  const { hole, board, outs } = dealDraw(rng, flop ? 3 : 4, [4, 8, 9, 9, 12, 15]);
  const name = outs === 8 ? "a straight draw that two ranks complete" : DRAW_NAMES[outs];
  if (rng() < 0.5) {
    return {
      text: "How many cards give you a straight or a flush?", hole, board,
      ...numberChoices(rng, outs, [2, 3, 4, 6, 8, 9, 12, 15, 17, 18, 21], String),
      explain: `You have ${name}: ${outs} outs.${outs > 9 ? " Cards that complete both are counted once." : ""}`,
    };
  }
  const chance = hitChance(outs, 52 - 2 - board.length, flop ? 2 : 1);
  const rule = outs * (flop ? 4 : 2);
  return {
    text: flop ? "About how often will you make a straight or flush by the river?" : "About how often will the river give you a straight or flush?",
    hole, board,
    ...numberChoices(rng, chance, [0.02, 0.04, 0.09, 0.17, 0.2, 0.26, 0.35, 0.45, 0.54, 0.65, 0.72, 0.8].filter((x) => Math.abs(x - chance) > 0.055), pct),
    explain: `You have ${outs} outs. The shortcut is outs times ${flop ? 4 : 2}, which gives ${rule}%. The exact figure is ${pct(chance)}.${rule / 100 - chance > 0.04 ? " The shortcut runs high with this many outs." : ""}`,
  };
}

function potOdds(rng: Rng): Question {
  const pot = 20 + randomInt(rng, 17) * 5;
  const bet = Math.max(5, Math.round((pot * pick(rng, [0.2, 0.33, 0.5, 0.67, 1])) / 5) * 5);
  const need = requiredEquity(pot + bet, bet);
  if (rng() < 0.4) {
    return {
      text: "How often do you need to win for a call to break even?", facts: [["Pot before the bet", usd(pot)], ["Bet to you", usd(bet)]],
      ...numberChoices(rng, need, [0.05, 0.1, 0.15, 0.2, 0.25, 0.33, 0.4, 0.5, 0.6].filter((x) => Math.abs(x - need) > 0.035), pct),
      explain: `You pay ${usd(bet)} to win a final pot of ${usd(pot + 2 * bet)}. ${bet} ÷ ${pot + 2 * bet} = ${pct(need)}.`,
    };
  }
  return until(() => {
    const { hole, board, outs } = dealDraw(rng, 4, [4, 8, 9, 12, 15]);
    const chance = hitChance(outs, 46, 1);
    if (Math.abs(chance - need) < 0.035) return null;
    const call = chance > need;
    return {
      text: "It’s the turn and your opponent is all in. You think you only win if you complete your draw. Call or fold?",
      hole, board, facts: [["Pot before the bet", usd(pot)], ["Bet to you", usd(bet)]], choices: ["Call", "Fold"], answer: call ? 0 : 1,
      explain: `You have ${outs} outs, about ${pct(chance)}. You need ${pct(need)} at this price (${bet} ÷ ${pot + 2 * bet}), so ${call ? "calling makes money" : "calling loses money"} over time.`,
    };
  });
}

function trackPot(rng: Rng): Question {
  const lines: string[] = [];
  const sums: string[] = [];
  let pot = 0;
  const raise = pick(rng, [6, 8, 10, 12]);
  const callers = 1 + randomInt(rng, 3);
  const blindsFold = rng() < 0.6;
  pot += raise * (callers + 1) + (blindsFold ? 3 : 0);
  sums.push(`Before the flop: $${raise} × ${callers + 1}${blindsFold ? " plus $3 in blinds" : ""} = $${pot}.`);
  const people = (n: number) => (n === 1 ? "One player calls" : n === 2 ? "Two players call" : "Three players call");
  lines.push(blindsFold ? `A player raises to $${raise}. ${people(callers)}. Both blinds ($1 and $2) fold.`
    : callers === 1 ? `The small blind ($1 already in) raises to $${raise} in total and the big blind calls.`
    : callers === 2 ? `The button raises to $${raise}. The small blind and big blind both call.`
    : `A player raises to $${raise}. The button, small blind and big blind all call.`);
  let live = callers + 1;
  for (const street of ["Flop", "Turn"].slice(0, rng() < 0.45 ? 1 : 2)) {
    const bet = Math.max(5, Math.round((pot * pick(rng, [0.33, 0.5, 0.67])) / 5) * 5);
    const stay = 1 + randomInt(rng, live - 1);
    if (rng() < 0.2) {
      lines.push(`${street}: ${live === 2 ? "both players check" : "everyone checks"}.`);
      continue;
    }
    lines.push(`${street}: one player bets $${bet}. ${people(stay)}${live - 1 - stay > 0 ? " and the rest fold" : ""}.`);
    pot += bet * (stay + 1);
    sums.push(`${street}: $${bet} × ${stay + 1} = $${bet * (stay + 1)}, so $${pot}.`);
    live = stay + 1;
  }
  const near = [pot - raise, pot + raise, Math.round(pot * 0.8), Math.round(pot * 1.25), pot + 15, pot - 12].filter((x) => Math.abs(x - pot) >= 4);
  return {
    text: "How much is in the pot now?", lines, ...numberChoices(rng, pot, near, usd),
    explain: sums.join(" "),
  };
}

/** True when a single card in someone's hand would make a straight. */
function oneCardStraight(board: Card[]): boolean {
  const suitless = board.map((c, i) => (c >> 2) * 4 + (i % 4));
  return Array.from({ length: 13 }, (_, r) => r).some((r) => categoryOf(evaluate([...suitless, r * 4 + 1].filter((c, i, all) => all.indexOf(c) === i))) === 4);
}

/** A made hand worth betting: a strong top pair or better that uses a hole card. */
function dealValue(rng: Rng, size: 3 | 5, test: (board: Card[]) => boolean) {
  return until(() => {
    const d = shuffledDeck(rng);
    const hole = d.slice(0, 2);
    const board = d.slice(2, 2 + size);
    if (!OPEN.CO.has(handClass(hole[0], hole[1])) || !test(board)) return null;
    const top = Math.max(...board.map((c) => c >> 2));
    const mine = categoryOf(evaluate([...hole, ...board]));
    const onBoard = categoryOf(evaluate(board));
    const [a, b] = hole.map((c) => c >> 2);
    const topPair = mine === 1 && onBoard === 0 && ((a === top && b >= 9) || (b === top && a >= 9) || (a === b && a > top));
    const better = mine > onBoard && mine >= 2 && mine <= 3 && onBoard === 0;
    return topPair || better ? { hole, board } : null;
  });
}

/** A river where the learner has one pair, and it isn't the top one. */
function dealMiddling(rng: Rng) {
  return until(() => {
    const d = shuffledDeck(rng);
    const hole = d.slice(0, 2);
    const board = d.slice(2, 7);
    const ranks = [...new Set(board.map((c) => c >> 2))].sort((a, b) => b - a);
    if (ranks.length < 5 || textureOf(board).suited > 2 || categoryOf(evaluate([...hole, ...board])) !== 1) return null;
    return hole.some((c) => c >> 2 === ranks[1] || c >> 2 === ranks[2]) ? { hole, board } : null;
  });
}

function betSizing(rng: Rng): Question {
  const pot = 15 + randomInt(rng, 14) * 5;
  const size = (f: number) => Math.max(2, Math.round(pot * f));
  const roll = rng();
  if (roll < 0.25) {
    const f = pick(rng, [[1 / 3, "a third"], [1 / 2, "half"], [2 / 3, "two thirds"], [3 / 4, "three quarters"]] as const);
    return {
      text: `Which bet is about ${f[1]} of the pot?`, facts: [["Pot", usd(pot)]],
      ...numberChoices(rng, size(f[0]), [0.1, 0.2, 1 / 3, 0.5, 2 / 3, 0.85, 1, 1.3].filter((x) => Math.abs(x - f[0]) > 0.09).map(size), usd),
      explain: `${f[1][0].toUpperCase() + f[1].slice(1)} of $${pot} is about $${size(f[0])}.`,
    };
  }
  const choices = ["Check", `Bet $${size(0.33)} (a third)`, `Bet $${size(0.75)} (three quarters)`, `Bet $${size(2.5)} (two and a half times)`];
  if (roll < 0.43) {
    return {
      text: "You bet the flop and were called, and the turn was checked. On the river they check again. What’s best?", ...dealMiddling(rng),
      facts: [["Pot", usd(pot)], ["Opponents", "One, a solid player"]], choices, answer: 0,
      explain: "A middling pair wins often enough if you just show it down. If you bet, worse hands fold and better ones call, whatever the size.",
    };
  }
  const river = roll > 0.8;
  const wet = !river && roll > 0.62;
  const { hole, board } = dealValue(rng, river ? 5 : 3, (b) => {
    const t = textureOf(b);
    if (river) return t.suited < 3 && !t.paired && evaluate(b) >> 20 === 0 && !oneCardStraight(b);
    return wet ? t.wetness >= 0.5 && t.suited < 3 && !t.paired : t.wetness <= 0.05 && !t.paired;
  });
  const facts: [string, string][] = [["Pot", usd(pot)], ["Opponents", "One, who calls too much"]];
  if (river) {
    return {
      text: "It’s the river. Your opponent called your bets on the flop and turn and now checks. What’s best?", hole, board, facts, choices, answer: 2,
      explain: "You’re likely ahead and this is the last chance to get paid. A player who calls too much will pay a large bet with weaker pairs, but few hands can call one far bigger than the pot.",
    };
  }
  facts[1] = ["Opponents", "One, a solid player"];
  return {
    text: "You raised before the flop and got one call. They check. What’s the best size to bet?", hole, board, facts, choices, answer: wet ? 2 : 1,
    explain: wet
      ? "This board has straight and flush draws. A larger bet makes them pay to draw, and there are plenty of hands that will call it."
      : "This board has almost no draws, so few hands can catch up. A small bet keeps weaker hands in, and a big one would only be called by strong ones.",
  };
}

function bluffOrGiveUp(rng: Rng): Question {
  const pot = 20 + randomInt(rng, 13) * 5;
  if (rng() < 0.3) {
    const bet = Math.round((pot * pick(rng, [1 / 3, 1 / 2, 2 / 3, 1])) / 5) * 5;
    const need = bet / (bet + pot);
    return {
      text: "You bluff with a hand that can’t win if called. How often must they fold for it to break even?",
      facts: [["Pot", usd(pot)], ["Your bet", usd(bet)]],
      ...numberChoices(rng, need, [0.1, 0.15, 0.25, 0.33, 0.4, 0.5, 0.6, 0.67, 0.75].filter((x) => Math.abs(x - need) > 0.05), pct),
      explain: `You risk $${bet} to win $${pot}. ${bet} ÷ (${bet} + ${pot}) = ${pct(need)}.`,
    };
  }
  const kind = pick(rng, ["semi", "scare", "station", "crowd", "showdown"] as const);
  if (kind === "semi") {
    // A draw worth betting uses both hole cards and isn't to a low flush that could cost you a big pot.
    const { hole, board, outs } = until(() => {
      const d = dealDraw(rng, 3, [9, 12, 15]);
      const suited = d.hole[0] % 4 === d.hole[1] % 4 && textureOf(d.board).suited === 2;
      return suited && Math.max(d.hole[0] >> 2, d.hole[1] >> 2) >= 8 ? d : null;
    });
    return {
      text: "Your one opponent, a careful player, checks to you on the flop. Bet or check?", hole, board, facts: [["Pot", usd(pot)]],
      choices: ["Bet", "Check"], answer: 0,
      explain: `With ${outs} outs you have two ways to win: they fold now, or you hit about ${pct(hitChance(outs, 47, 2))} of the time by the river. That makes this a good semi-bluff.`,
    };
  }
  if (kind === "showdown") {
    return {
      text: "Nobody has bet since the flop. On the river your one opponent checks. Bet big or check?", ...dealMiddling(rng), facts: [["Pot", usd(pot)]],
      choices: ["Bet the pot", "Check"], answer: 1,
      explain: "Your middling pair can win if you just show it down. A big bet makes worse hands fold and better hands call, so it turns a decent hand into a poor bluff.",
    };
  }
  // A missed flush draw on the river.
  const miss = until(() => {
    const d = shuffledDeck(rng);
    const hole = d.slice(0, 2);
    const board = d.slice(2, 7);
    if (drawOuts(hole, board.slice(0, 4)) < 8 || categoryOf(evaluate([...hole, ...board])) !== 0) return null;
    const river = board[4] >> 2;
    const others = board.slice(0, 4).map((c) => c >> 2);
    const overcard = river >= 11 && others.every((r) => r < river - 1);
    return overcard === (kind === "scare") ? { hole, board } : null;
  });
  const base = { ...miss, facts: [["Pot", usd(pot)]] as [string, string][], choices: ["Bluff", "Give up"] };
  if (kind === "scare") return {
    ...base, answer: 0,
    text: "You bet the flop and turn, and one careful player called both. The river is an overcard and they check. Your draw missed. Bluff or give up?",
    explain: "You’re against one player who can fold, your earlier bets make a big hand believable, and the river card is one you could easily have. You also can’t win by checking. That’s a good bluff.",
  };
  if (kind === "station") return {
    ...base, answer: 1,
    text: "Your draw missed. Your one opponent has called every bet in every hand you’ve seen, and has just called you twice. Bluff or give up?",
    explain: "A bluff only works if they fold, and this player doesn’t. Save the money and bet big against them when you have a real hand.",
  };
  return {
    ...base, answer: 1,
    text: "Your draw missed. Three opponents have called you on every street. Bluff or give up?",
    explain: "All three have to fold. Even if each folds 60% of the time, everyone folds only about " + pct(0.6 ** 3) + " of the time.",
  };
}

const TYPES = ["Calling station", "Nit", "Maniac", "Solid regular"] as const;
const TYPE_FACTS: { plays: [number, number]; raises: [number, number]; signs: string[]; plan: string }[] = [
  {
    plays: [45, 62], raises: [2, 7], plan: "Bet your good hands bigger, and don’t bluff.",
    signs: ["Called three bets and showed down bottom pair.", "Called a raise from early position with 9♣ 4♣.", "Never raised the river, even with two pair.", "Said \"I just had to see it\" after a losing call.", "Called a pot-sized bet with ace high."],
  },
  {
    plays: [8, 14], raises: [4, 8], plan: "Take their blinds, and fold when they raise.",
    signs: ["Folded for forty minutes, then showed pocket kings.", "Folded top pair face up to a big turn bet.", "Raised once in the last hour and had aces.", "Folds the big blind to almost every raise.", "Checked the river with a set because a flush was possible."],
  },
  {
    plays: [50, 68], raises: [32, 48], plan: "Wait for a decent hand, then let them do the betting.",
    signs: ["Raised four hands in a row.", "Moved all in on the turn with a gutshot.", "Re-raised with J♦ 6♦ and showed it.", "Bet every street with seven high.", "Rebought twice in the last hour."],
  },
  {
    plays: [18, 25], raises: [14, 19], plan: "Avoid big pots without a strong hand, and look for weaker players.",
    signs: ["Raises more often from the button than from early seats.", "Bet a flush draw on the flop, then checked when it missed.", "Folded to a re-raise without fuss.", "Bets both strong hands and occasional draws.", "Almost never just calls the big blind."],
  },
];

function readPlayer(rng: Rng): Question {
  const answer = randomInt(rng, 4);
  const t = TYPE_FACTS[answer];
  const between = ([a, b]: [number, number]) => a + randomInt(rng, b - a + 1);
  return {
    text: "What kind of player is this?",
    facts: [["Hands seen", String(40 + randomInt(rng, 60))], ["Plays", `${between(t.plays)}% of hands`], ["Raises before the flop", `${between(t.raises)}%`]],
    lines: shuffle(rng, [...t.signs]).slice(0, 2), choices: [...TYPES], answer,
    explain: `${["Plays many hands but rarely raises", "Plays few hands and folds without a strong one", "Plays and raises far too many hands", "Plays a sensible number of hands and raises most of them"][answer]}. ${t.plan}`,
  };
}

const MAKERS: Record<DrillId, (rng: Rng) => Question> = {
  "who-wins": whoWins,
  "starting-hands": startingHands,
  "count-your-outs": countOuts,
  "pot-odds": potOdds,
  "track-the-pot": trackPot,
  "bet-sizing": betSizing,
  "bluff-or-give-up": bluffOrGiveUp,
  "read-the-player": readPlayer,
};

export function makeQuestion(id: DrillId, rng: Rng): Question {
  return { ...MAKERS[id](rng), drill: id };
}

