/** One practice table for each day of the guide: which hands to deal, and what counts as good. */
import { rankOf, type Card } from "@/engine/cards";
import { Category, categoryOf, evaluate } from "@/engine/evaluate";
import { handClass } from "@/engine/ranges";
import type { Rng } from "@/engine/rng";
import { legalActions, potOf, type Action, type HandState, type Position } from "@/engine/table";
import type { Decision } from "@/grading/grade";
import type { LevelId } from "@/opponents/levels";
import { drawOuts, textureOf, textureWord } from "@/strategy/board";
import { HAND_PERCENTILE } from "@/strategy/hands";
import { preflopSpot } from "@/strategy/preflop";
import { HERO } from "@/game/session";
import { calledFlop, facing, facingShare, hasLead, heroActed, raisesSoFar, rivals, type SpotFilter } from "./finder";
import { TAUGHT } from "./taught";
import { boardQuiz, moneyQuiz, outsQuiz, rangeQuiz, reasonQuiz, seatQuiz, typeQuiz, whoWonQuiz, type Quiz } from "./quizzes";

/** Says whether a decision met the day's aim, when that's narrower than the general verdict. */
export type Judge = (s: HandState, action: Action, d: Decision) => { good: boolean; note: string } | null;

interface Base {
  /** What to practise, in a sentence or two. */
  brief: string;
  /** Reminders shown beside the table. */
  tips: string[];
  count: number;
  /** Good answers needed out of `count`. */
  goal: number;
}
/** You're dealt into real hands at the key moment. */
export interface SpotRecipe extends Base {
  kind: "spots";
  /** Filters to rotate through. */
  finds: ((rng: Rng) => SpotFilter)[];
  /** Whether the hand can be played on after the key decision. */
  playOn: boolean;
  /** Choosing the amount is part of the exercise, so none is filled in. */
  ownSize?: boolean;
  judge?: Judge;
}
/** You answer a question about a hand on the table. */
export interface QuizRecipe extends Base {
  kind: "quiz";
  make: (rng: Rng) => Quiz;
}
/** A normal game of a set length. */
export interface GameRecipe extends Base {
  kind: "game";
  level: LevelId;
  /** Explains each step as it happens, and doesn't grade or rate. For the very first day. */
  guided?: boolean;
}
export type Recipe = SpotRecipe | QuizRecipe | GameRecipe;

// ---------------------------------------------------------------- small helpers

const made = (hole: readonly Card[], board: readonly Card[]) => categoryOf(evaluate([...hole, ...board]));
const overBoard = (board: readonly Card[]) => categoryOf(evaluate(board));
/** The learner's own cards improve on what the board gives everyone. */
const connects = (hole: readonly Card[], board: readonly Card[]) => made(hole, board) > overBoard(board);
const draws = (hole: readonly Card[], board: readonly Card[], atLeast = 4) => drawOuts(hole, board) >= atLeast && !connects(hole, board);
const percentile = (hole: readonly Card[]) => HAND_PERCENTILE[handClass(hole[0], hole[1])];
const topPairPlus = (hole: readonly Card[], board: readonly Card[]) => {
  const m = made(hole, board);
  if (!connects(hole, board)) return false;
  if (m >= Category.TwoPair) return true;
  const top = Math.max(...board.map(rankOf));
  return hole.some((c) => rankOf(c) === top) || (rankOf(hole[0]) === rankOf(hole[1]) && rankOf(hole[0]) > top);
};
/** Calling ends the betting before the flop, so the price settles it. */
const lastBet = (s: HandState) => {
  const spot = preflopSpot(s, HERO);
  return raisesSoFar(s, 0) >= 1 && spot.behind < spot.toCall * 0.3;
};
const canCheck = (s: HandState) => legalActions(s).canCheck;
const even = (n: number, dollars: number) => Array<number>(n).fill(dollars);
const share = (s: HandState, to: number) => (to - s.currentBet) / (potOf(s) + facing(s));

const EARLY: Position[] = ["UTG", "UTG+1", "UTG+2"];
const MIDDLE: Position[] = ["LJ", "HJ"];
const LATE: Position[] = ["CO", "BTN"];

// ---------------------------------------------------------------- judges

/** On bet sizing day the size has to suit the board, not just avoid being a mistake. */
const sizeJudge: Judge = (s, action, d) => {
  const board = s.setup.runout.slice(0, s.street + 2);
  const word = s.street === 3 ? "river" : textureWord(textureOf(board));
  if (action.type !== "raise") return { good: d.verdict === "good" || d.verdict === "close", note: d.why };
  if (action.to >= legalActions(s).maxTo && share(s, action.to) <= 1.3) return { good: true, note: "You had little enough left that all in is the natural size." };
  const f = share(s, action.to);
  const crowd = rivals(s) >= 3;
  const [low, usual] = { dry: [0.22, 0.7], medium: [0.3, 0.85], wet: [0.58, 1.1], river: [0.48, 1.1] }[word]!;
  const high = crowd ? 1.1 : usual;
  const said = `You bet about ${Math.round(f * 100)}% of the pot${f < low ? ", which is too small here" : f > high ? ", which is more than you need" : word === "dry" && f > 0.55 && !crowd ? ". That’s fine, and a little more than you need" : ""}. `;
  const reason: Record<string, string> = {
    dry: "This board has few draws, so a third to a half of the pot is enough. It keeps weaker hands in.",
    medium: "This board has some draws. Anything from about a third to three quarters of the pot works.",
    wet: "This board is full of draws. Bet two thirds of the pot or more, so they pay to see the next card.",
    river: "This is the last chance to get paid, and people who have come this far usually call. Half the pot or more is right.",
  };
  return { good: f >= low && f <= high, note: said + (crowd && f > usual ? "With three or more opponents, a bigger bet is right." : reason[word]) };
};

// ---------------------------------------------------------------- the tables

export const RECIPES: Record<string, Recipe> = {
  // ---- week 1
  "how-a-hand-works": {
    kind: "game", level: 1, guided: true, count: 8, goal: 8,
    brief: "Play eight hands against beginners. The app explains each step as it happens. Don’t worry about playing well yet.",
    tips: ["Fold, call or raise when there’s a bet.", "Check or bet when there isn’t.", "Nothing here is graded."],
  },
  "hand-rankings": {
    kind: "quiz", make: whoWonQuiz, count: 15, goal: 13,
    brief: "Hands are played to the end and the cards are turned up. Say who wins before the dealer does.",
    tips: ["Find each player’s best five cards out of seven.", "Same kind of hand? Compare the cards that make it, then the kickers.", "If the best five are equal, the pot is split."],
  },
  "betting-rules": {
    kind: "quiz", make: moneyQuiz, count: 15, goal: 12,
    brief: "Keep track of the money: the pot, the price of a call, the smallest raise, and side pots.",
    tips: ["The pot includes the bets still in front of players.", "To call, pay the difference.", "A raise must be at least as big as the last bet or raise.", "An all-in player can win only what they matched."],
  },
  position: {
    kind: "quiz", make: seatQuiz, count: 15, goal: 13,
    brief: "Find your place from the dealer button, and work out who acts when.",
    tips: ["Clockwise from the button: small blind, big blind, under the gun.", "Before the flop, under the gun starts and the big blind is last.", "After the flop, the first player left of the button starts and the button is last."],
  },
  "starting-hands": {
    kind: "spots", playOn: false, count: 20, goal: 17,
    brief: "Everyone before you has folded. Raise or fold, from every seat.",
    tips: ["Tight early, loose late.", "First in, raise or fold. Don’t just call.", "Three to four times the big blind is a normal raise."],
    finds: [EARLY, MIDDLE, LATE, LATE].map((positions) => () => ({
      level: 3, street: 0, positions, want: ["raise", "fold"],
      // Skip hopeless hands. The borderline of each seat is where the learning is.
      cards: (h) => percentile(h) < 0.55,
      at: (s) => raisesSoFar(s, 0) === 0 && !s.events.some((e) => e.type === "action" && e.action === "call"),
    })),
  },
  "facing-raises": {
    kind: "spots", playOn: false, count: 20, goal: 16,
    brief: "Someone has raised, or re-raised you. Fold, call or raise again.",
    tips: ["Who raised, and from where?", "Pairs and suited connectors need deep stacks.", "Most hands are folds against an early raise.", "Re-raise your best hands, and a few suited aces as bluffs."],
    finds: [
      () => ({ level: 3, street: 0, positions: [...MIDDLE, ...LATE], want: ["fold", "fold", "call", "raise"], cards: (h) => percentile(h) < 0.35, at: (s) => raisesSoFar(s, 0) === 1 }),
      () => ({ level: 3, street: 0, positions: ["BB", "SB"], want: ["fold", "fold", "call", "raise"], cards: (h) => percentile(h) < 0.45, at: (s) => raisesSoFar(s, 0) === 1 && facing(s) >= 3 }),
      () => ({ level: 3, street: 0, want: ["fold", "call", "raise"], cards: (h) => percentile(h) < 0.12, at: (s) => raisesSoFar(s, 0) === 2 && heroActed(s, 0) }),
    ],
  },
  "limps-and-blinds": {
    kind: "spots", playOn: false, ownSize: true, count: 20, goal: 16,
    brief: "Players have limped in, or you’re in the blinds. Decide what your hand is worth.",
    tips: ["Good hand and limpers in front: raise to about 4 big blinds plus one for each.", "Small pairs and suited connectors like a cheap flop.", "In the big blind, never fold when checking is free.", "The small blind plays the whole hand out of position."],
    finds: [
      () => ({ level: 2, street: 0, positions: [...MIDDLE, ...LATE], want: ["raise", "call", "fold"], cards: (h) => percentile(h) < 0.5, at: (s) => raisesSoFar(s, 0) === 0 && s.events.some((e) => e.type === "action" && e.action === "call") }),
      () => ({ level: 2, street: 0, positions: ["BB"], want: ["check", "raise"], cards: (h) => percentile(h) < 0.4, at: (s) => raisesSoFar(s, 0) === 0 }),
      () => ({ level: 3, street: 0, positions: ["SB"], want: ["raise", "call", "fold"], cards: (h) => percentile(h) < 0.6, at: (s) => raisesSoFar(s, 0) === 0 }),
      () => ({ level: 3, street: 0, positions: ["BB"], want: ["fold", "call"], cards: (h) => percentile(h) < 0.6, at: (s) => raisesSoFar(s, 0) === 1 }),
    ],
  },
  "week-1-game": {
    kind: "game", level: 1, count: 25, goal: 18,
    brief: "Play 25 hands against beginners. Concentrate on your choices before the flop, and do your best after it.",
    tips: ["Fold most hands.", "Raise when you’re first in.", "Notice your seat every time."],
  },

  // ---- week 2
  "outs-and-equity": {
    kind: "quiz", make: outsQuiz, count: 15, goal: 12,
    brief: "You’re on a draw. Count your outs and estimate how often they come.",
    tips: ["Flush draw: 9. Open-ended straight draw: 8. One missing rank: 4.", "Don’t count the same card twice.", "Times 2 for the next card, times 4 for both."],
  },
  "pot-odds": {
    kind: "spots", playOn: true, count: 15, goal: 12,
    brief: "You’re drawing and someone has bet. Compare the price with your chance of getting there.",
    tips: ["Outs times 2 for the next card.", "Needed: the call divided by the final pot.", "Half-pot bet: 25%. Full pot: 33%."],
    finds: [1, 2, 2].map((street) => () => ({
      level: 3, street: street as 1 | 2, want: ["call", "fold"], clear: 0.05, rule: TAUGHT.potOdds,
      cards: (h, b) => draws(h, b.slice(0, street + 2)), at: (s) => facing(s) > 0,
    })),
  },
  "expected-value": {
    kind: "spots", playOn: true, count: 15, goal: 11,
    brief: "The price isn’t quite right, or the stacks are short. Decide whether you can win enough later.",
    tips: ["How much is behind? No money left means no implied odds.", "Hidden draws get paid. Obvious ones don’t.", "Small pairs need about 15 times the call behind."],
    finds: [
      () => ({ level: 3, street: 1, want: ["call", "fold"], clear: 0.05, rule: TAUGHT.impliedOdds, cards: (h, b) => draws(h, b.slice(0, 3)), at: (s) => facing(s) > 0 && facingShare(s) >= 0.4 }),
      (rng) => ({ level: 2, street: 1, want: ["call", "fold"], clear: 0.05, rule: TAUGHT.impliedOdds, stacks: (_, n) => even(n, 50 + Math.floor(rng() * 4) * 10), cards: (h, b) => draws(h, b.slice(0, 3)), at: (s) => facing(s) > 0 }),
      (rng) => ({
        level: 3, street: 0, positions: [...LATE, "BB"], want: ["call", "fold"], rule: TAUGHT.impliedOdds, stacks: (_, n) => even(n, rng() < 0.5 ? 60 : 200),
        cards: (h) => handClass(h[0], h[1]).length === 2 && rankOf(h[0]) <= 7, at: (s) => raisesSoFar(s, 0) === 1,
      }),
    ],
  },
  "reading-the-board": {
    kind: "quiz", make: boardQuiz, count: 15, goal: 12,
    brief: "Look at the board and say what’s possible: the best hand, how wet it is, and how strong yours really is.",
    tips: ["Three of a suit: a flush is possible.", "Three ranks that fit in five in a row: a straight is possible.", "A pair on the board: a full house or four of a kind is possible."],
  },
  "why-you-bet": {
    kind: "quiz", make: reasonQuiz, count: 15, goal: 12,
    brief: "It’s checked to you, or you’re first. Choose a plan and the reason for it.",
    tips: ["Would worse hands call? Bet for value.", "Would better hands fold? A bluff can work.", "Neither? Check."],
  },
  "flop-with-the-lead": {
    kind: "spots", playOn: true, count: 15, goal: 12,
    brief: "You raised before the flop and it’s your turn to bet or check.",
    tips: ["Whose flop is it? High cards suit you, low connected ones suit them.", "One opponent and a dry board: bet often, and small.", "Several opponents: bet when you have something."],
    finds: [1, 1, 2].map((most) => () => ({
      level: 3, street: 1, want: most === 1 ? ["raise", "raise", "check"] : ["raise", "check", "check"], clear: 0.05, rule: TAUGHT.flopLead,
      at: (s) => hasLead(s) && canCheck(s) && (most === 1 ? rivals(s) === 1 : rivals(s) >= 2),
    })),
  },
  "flop-facing-a-bet": {
    kind: "spots", playOn: true, count: 15, goal: 12,
    brief: "You called before the flop and now someone bets. Fold, call or raise.",
    tips: ["Top pair or a good draw: continue.", "The smaller the bet, the more hands you keep.", "Two pair or better: usually raise.", "Nothing and no draw: fold without regret."],
    finds: [() => ({ level: 3, street: 1, want: ["fold", "call", "raise"], at: (s) => facing(s) > 0 && !heroActed(s, 1), clear: 0.05, rule: TAUGHT.flopCalled, cards: (h, b) => percentile(h) < 0.4 && (connects(h, b.slice(0, 3)) || draws(h, b.slice(0, 3)) || percentile(h) < 0.25) })],
  },
  "week-2-game": {
    kind: "game", level: 2, count: 30, goal: 22,
    brief: "Play 30 hands at the home game. Think about the price on every call, and have a reason for every flop bet.",
    tips: ["What does this call need?", "Why am I betting?", "What’s the best possible hand here?"],
  },

  // ---- week 3
  ranges: {
    kind: "quiz", make: rangeQuiz, count: 12, goal: 9,
    brief: "Follow what one player did on each street, then pick the hand that fits.",
    tips: ["Start before the flop: what would they raise or call with?", "Each action removes some hands.", "Never add a hand back in."],
  },
  "bet-sizing": {
    kind: "spots", playOn: true, ownSize: true, count: 15, goal: 12, judge: sizeJudge,
    brief: "You have a hand worth betting. Pick a size that suits the board.",
    tips: ["Dry board: a third to a half.", "Wet board: two thirds or more.", "River, with a good hand: half the pot or more.", "Work out the pot first."],
    finds: [1, 1, 2, 3].map((street) => () => ({
      level: 3, street: street as 1 | 2 | 3, want: ["raise"], clear: 0.05, rule: TAUGHT.sizing,
      cards: (h, b) => topPairPlus(h, b.slice(0, street + 2)) && percentile(h) < 0.35, at: canCheck,
    })),
  },
  "turn-play": {
    kind: "spots", playOn: true, count: 15, goal: 12,
    brief: "The turn is out and it’s up to you. Either you bet the flop and got called, or they bet it and have now stopped. Bet or check?",
    tips: ["Still ahead of the hands that call? Bet again.", "Decent hand that hates a raise? Check.", "Picked up a draw? Betting gives you two ways to win.", "They bet the flop and stopped? Bet your top pairs, draws and overcards."],
    finds: [
      () => ({ level: 3, street: 2, want: ["raise", "check"], at: (s) => hasLead(s) && canCheck(s), clear: 0.05, rule: TAUGHT.turn }),
      () => ({ level: 3, street: 2, want: ["raise", "check"], at: (s) => calledFlop(s) && canCheck(s) && rivals(s) === 1, clear: 0.05, rule: TAUGHT.theyStopped })],
  },
  "turn-and-river": {
    kind: "spots", playOn: false, count: 15, goal: 12,
    brief: "It’s the river. Usually nobody has bet yet, and sometimes they bet first. Get paid, or take the showdown?",
    tips: ["Which worse hands would call?", "If they’ve been calling, don’t be shy.", "Medium hands check.", "They bet and you’re very strong? Raise. With one pair, never."],
    finds: [
      ...Array<() => SpotFilter>(4).fill(() => ({ level: 2, street: 3, want: ["raise", "check"], at: (s) => canCheck(s) && rivals(s) <= 2, clear: 0.05, rule: TAUGHT.river, cards: (h, b) => connects(h, b) })),
      // Regulars bet the river often enough to find these quickly.
      () => ({ level: 4, street: 3, want: ["raise"], at: (s) => facing(s) >= 4 && facingShare(s) <= 1 && rivals(s) <= 2, clear: 0.04, rule: TAUGHT.riverBet, cards: (h, b) => percentile(h) < 0.35 && made(h, b) >= Category.Trips && connects(h, b) }),
      () => ({ level: 4, street: 3, want: ["call"], at: (s) => facing(s) >= 6 && facingShare(s) <= 0.8 && rivals(s) === 1, clear: 0.04, rule: TAUGHT.riverBet, cards: (h, b) => percentile(h) < 0.35 && topPairPlus(h, b) && made(h, b) === Category.Pair }),
    ],
  },
  "facing-big-bets": {
    kind: "spots", playOn: false, count: 15, goal: 11,
    brief: "You have a decent hand and someone puts in a big bet or a raise. These are ordinary players, who don’t bluff enough. Is your hand good enough?",
    tips: ["What does the price need?", "What would this player do this with?", "Quiet players who wake up on the turn or river have it.", "For opponents who do bluff enough, try the balanced play drill."],
    finds: [
      () => ({ level: 3, street: 2, want: ["fold"], clear: 0.05, rule: TAUGHT.bigBets, cards: (h, b) => connects(h, b.slice(0, 4)), at: (s) => facing(s) >= 12 && facingShare(s) >= 0.5 }),
      () => ({ level: 3, street: 2, want: ["call"], clear: 0.05, rule: TAUGHT.bigBets, cards: (h, b) => topPairPlus(h, b.slice(0, 4)), at: (s) => facing(s) >= 12 && facingShare(s) >= 0.5 }),
      () => ({ level: 3, street: 3, want: ["fold"], clear: 0.05, rule: TAUGHT.bigBets, cards: (h, b) => connects(h, b), at: (s) => facing(s) >= 12 && facingShare(s) >= 0.45 }),
      () => ({ level: 3, street: 3, want: ["call", "raise"], clear: 0.05, rule: TAUGHT.bigBets, cards: (h, b) => connects(h, b) && made(h, b) >= Category.TwoPair, at: (s) => facing(s) >= 12 && facingShare(s) >= 0.45 }),
      () => ({ level: 2, street: 2, want: ["fold"], clear: 0.05, rule: TAUGHT.bigBets, cards: (h, b) => topPairPlus(h, b.slice(0, 4)), at: (s) => heroActed(s, 2) && raisesSoFar(s, 2) >= 2 }),
    ],
  },
  bluffing: {
    kind: "spots", playOn: true, count: 15, goal: 12,
    brief: "You don’t have much. Is this a spot to bluff, or one to leave alone?",
    tips: ["How many opponents have to fold?", "Can you still improve?", "Would you play a good hand this way?", "A bluff of half the pot needs to work one time in three."],
    finds: [
      () => ({ level: 3, street: 1, want: ["raise", "raise", "check"], clear: 0.05, rule: TAUGHT.bluffs, cards: (h, b) => !connects(h, b.slice(0, 3)), at: canCheck }),
      () => ({ level: 4, street: 2, want: ["raise"], clear: 0.05, rule: TAUGHT.bluffs, cards: (h, b) => draws(h, b.slice(0, 4), 8), at: canCheck }),
      () => ({ level: 2, street: 3, want: ["check"], clear: 0.05, rule: TAUGHT.bluffs, cards: (h, b) => !connects(h, b), at: canCheck }),
    ],
  },
  "week-3-game": {
    kind: "game", level: 3, count: 30, goal: 22,
    brief: "Play 30 hands at the mixed table. You count the pot yourself now.",
    tips: ["Where does this hand sit among all the hands you could have?", "Bet good hands on the river.", "Believe big raises from quiet players."],
  },

  // ---- week 4
  "stack-depth": {
    kind: "spots", playOn: true, count: 15, goal: 12,
    brief: "The stacks are short, so one or two bets decide everything. Commit or get out.",
    tips: ["Compare the smaller stack with the pot.", "Stack no bigger than the pot: top pair is usually good enough to go all in.", "Against an all-in, only the price matters."],
    finds: [
      (rng) => ({ level: 3, street: 1, want: ["raise", "check", "call", "fold"], clear: 0.05, rule: TAUGHT.shortStacks, stacks: (_, n) => even(n, 40 + Math.floor(rng() * 5) * 10), at: (s) => s.players[0].stack <= potOf(s) * 2.5 }),
      (rng) => ({ level: 3, street: 0, want: ["call", "fold"], clear: 0.08, stacks: (_, n) => Array.from({ length: n }, (__, i) => (i ? 20 + Math.floor(rng() * 6) * 5 : 200)), cards: (h) => percentile(h) < 0.3, at: lastBet }),
    ],
  },
  "player-types": {
    kind: "quiz", make: typeQuiz, count: 12, goal: 10,
    brief: "Read one player’s record over 40 hands and say what kind of player they are.",
    tips: ["Many hands or few?", "Raising or calling?", "What did they show down, and how did they bet it?"],
  },
  adjusting: {
    kind: "spots", playOn: true, count: 16, goal: 12,
    brief: "The label under a name tells you who you’re up against. Leave the baseline, and play to beat that kind of player.",
    tips: ["Calling station: value bets, no bluffs.", "Tight player: steal small pots, believe big bets.", "Maniac: call them down with decent hands."],
    finds: [
      () => ({ level: 2, street: 3, styles: ["station"], want: ["raise", "check"], clear: 0.05, rule: TAUGHT.byType("station"), at: canCheck }),
      () => ({ level: 3, street: 1, styles: ["nit"], want: ["raise"], clear: 0.05, rule: TAUGHT.byType("nit"), at: canCheck }),
      () => ({ level: 3, street: 2, styles: ["maniac"], want: ["call", "call", "fold"], clear: 0.05, rule: TAUGHT.byType("maniac"), cards: (h) => percentile(h) < 0.35, at: (s) => facing(s) > 0 }),
      () => ({ level: 3, street: 2, styles: ["nit"], want: ["fold"], clear: 0.05, rule: TAUGHT.byType("nit"), cards: (h) => percentile(h) < 0.35, at: (s) => facing(s) > 0 }),
      () => ({ level: 2, street: 2, styles: ["station"], want: ["raise", "check"], clear: 0.05, rule: TAUGHT.byType("station"), at: canCheck }),
    ],
  },
  multiway: {
    kind: "spots", playOn: true, count: 15, goal: 12,
    brief: "At least three opponents saw the flop. Somebody usually has something.",
    tips: ["Bluff less. Everyone has to fold.", "Bet strong hands bigger: there are more people to pay you.", "One pair is worth less than it looks."],
    finds: [
      () => ({ level: 2, street: 1, want: ["raise", "check"], clear: 0.05, rule: TAUGHT.crowd, at: (s) => canCheck(s) && rivals(s) >= 3 }),
      () => ({ level: 2, street: 1, want: ["fold", "call", "raise"], clear: 0.05, rule: TAUGHT.crowd, cards: (h) => percentile(h) < 0.5, at: (s) => facing(s) > 0 && rivals(s) >= 3 }),
    ],
  },
  customs: {
    kind: "quiz", make: moneyQuiz, count: 12, goal: 10,
    brief: "Count the money the way you would at a live table, with no numbers on the screen to help.",
    tips: ["White $1, red $5, green $25, black $100.", "Add the bets in front of players to the middle.", "Say the amount before you raise."],
  },
  bankroll: {
    kind: "spots", playOn: false, count: 30, goal: 27,
    brief: "The patience test: 30 hands exactly as they’re dealt. Most are folds. Stay on the chart however dull it gets.",
    tips: ["Nobody is watching. Fold.", "You aren’t due for a good hand.", "Bored isn’t a reason to call."],
    finds: [() => ({ level: 3, street: 0, clear: -1, at: () => true })],
  },
  "your-first-session": {
    kind: "game", level: 4, count: 100, goal: 75,
    brief: "One hundred hands against the regulars, about what you’d play in three hours at a live table. Take breaks. You can leave and come back.",
    tips: ["Start from the baseline. Leave it only when you’ve seen a reason.", "Count the pot.", "Leave the table for five minutes if you get annoyed."],
  },
};

