/**
 * Checks that the course works: plays the way someone would who knows only the
 * rules taught by the end of each week, and rates the result like a real game.
 * If following a lesson earned bad marks, the lesson or the grading would be wrong.
 *   npx tsx scripts/follow-course.ts [hands] [level] [week, 0 to 4] [show the worst n decisions]
 */
import { cardsLabel, rankOf } from "@/engine/cards";
import { Category, categoryOf, evaluate } from "@/engine/evaluate";
import { handClass } from "@/engine/ranges";
import { seededRng, type Rng } from "@/engine/rng";
import { boardOf, legalActions, liveSeats, potOf, type Action, type HandState } from "@/engine/table";
import { historyLines } from "@/game/history";
import { HERO, Session } from "@/game/session";
import { actionWords } from "@/grading/explain";
import { gradeHand, type Decision } from "@/grading/grade";
import { LOSS_CAP, ratingForLoss, type RatedHand } from "@/grading/rating";
import type { LevelId } from "@/opponents/levels";
import { drawOuts, textureOf, textureWord } from "@/strategy/board";
import { preflopSpot, soundPlay, standardRaise } from "@/strategy/preflop";

/** The hand in the words the lessons use. */
type Kind = "nothing" | "small pair" | "middle pair" | "top pair" | "strong" | "very strong";

function kindOf(s: HandState): Kind {
  const hole = s.setup.holes[HERO];
  const board = boardOf(s);
  const mine = categoryOf(evaluate([...hole, ...board]));
  const shared = board.length === 5 ? categoryOf(evaluate(board)) : board.length > 1 && new Set(board.map(rankOf)).size < board.length ? Category.Pair : Category.HighCard;
  const ranks = board.map(rankOf).sort((a, b) => b - a);
  const [a, b] = hole.map(rankOf);
  const pocket = a === b;
  if (mine >= Category.Trips && mine > shared) return "very strong";
  if (mine === Category.TwoPair && !pocket && ranks.includes(a) && ranks.includes(b)) return "very strong";
  if (pocket) return a > ranks[0] ? "strong" : a > ranks[1] ? "middle pair" : "small pair";
  const paired = [a, b].filter((r) => ranks.includes(r));
  if (!paired.length) return "nothing";
  const best = Math.max(...paired);
  if (best === ranks[0]) return (best === a ? b : a) >= 9 ? "strong" : "top pair";
  return best >= ranks[1] ? "middle pair" : "small pair";
}

const raiseTo = (s: HandState, to: number): Action => {
  const l = legalActions(s);
  if (!l.canRaise) return l.canCheck ? { type: "check" } : { type: "call" };
  return { type: "raise", to: Math.max(l.minTo, Math.min(l.maxTo, Math.round(to))) };
};
/** A bet or raise of this share of the pot. */
const bet = (s: HandState, share: number) => raiseTo(s, s.currentBet + share * (potOf(s) + legalActions(s).callAmount));
const pass = (s: HandState): Action => ({ type: legalActions(s).canCheck ? "check" : "fold" });
const call = (s: HandState): Action => ({ type: legalActions(s).canCheck ? "check" : "call" });

/** Never played before: likes any ace, picture, pair or two of a suit, and hates folding. */
function beginner(s: HandState, rng: Rng): Action {
  const l = legalActions(s);
  if (s.street === 0) {
    const h = handClass(...s.setup.holes[HERO]);
    if (/^(AA|KK|QQ|AK)/.test(h)) return raiseTo(s, 8);
    const likes = /[AKQ]/.test(h) || h.length === 2 || h[2] === "s" || rng() < 0.2;
    return likes && l.callAmount <= 30 ? call(s) : pass(s);
  }
  const kind = kindOf(s);
  if (l.canCheck) return kind === "very strong" || kind === "strong" ? raiseTo(s, 10) : { type: "check" };
  if (kind === "nothing" && drawOuts(s.setup.holes[HERO], boardOf(s)) < 4) return rng() < 0.25 ? call(s) : pass(s);
  return call(s);
}

/** Day 5 to 7. People misremember a chart now and then, so one hand in ten is played a seat too loose or too tight. */
function chart(s: HandState, rng: Rng): Action {
  const spot = preflopSpot(s, HERO);
  const slip = rng() < 0.1 ? (rng() < 0.5 ? 1 : -1) : 0;
  const play = soundPlay(handClass(...s.setup.holes[HERO]), spot, slip);
  return play === "fold" ? pass(s) : play === "call" ? call(s) : raiseTo(s, standardRaise(spot) * s.setup.bigBlind);
}

const madeLead = (s: HandState): boolean => {
  const raises = s.events.slice(0, s.events.findIndex((e) => e.type === "street")).filter((e) => e.type === "action" && e.action === "raise");
  const last = raises[raises.length - 1];
  return last?.type === "action" && last.seat === HERO;
};

/** Day 8: "Top pair or better, bet half the pot. Smaller pair, call one small bet. Nothing, give up." */
function week1(s: HandState): Action {
  const l = legalActions(s);
  const kind = kindOf(s);
  const good = kind === "top pair" || kind === "strong" || kind === "very strong";
  if (l.canCheck) return good ? bet(s, 0.5) : { type: "check" };
  if (good) return kind === "very strong" ? raiseTo(s, s.currentBet * 3) : call(s);
  const small = l.callAmount <= potOf(s) / 4 && s.street === 1;
  return kind !== "nothing" && small ? call(s) : pass(s);
}

/** Days 9 to 16: price of a call, texture, when to bet the flop. */
function week2(s: HandState): Action {
  const l = legalActions(s);
  const kind = kindOf(s);
  const board = boardOf(s);
  const others = liveSeats(s).length - 1;
  const outs = s.street < 3 ? drawOuts(s.setup.holes[HERO], board) : 0;
  const wet = textureWord(textureOf(board)) !== "dry";
  if (l.canCheck) {
    if (kind === "very strong" || kind === "strong" || kind === "top pair") return bet(s, wet ? 0.67 : 0.4);
    if (s.street === 1 && others === 1 && madeLead(s) && (outs >= 4 || rankOf(s.setup.holes[HERO][0]) >= 10 || !wet)) return bet(s, 0.33);
    return { type: "check" };
  }
  const price = l.callAmount / (potOf(s) + l.callAmount);
  if (kind === "very strong") return raiseTo(s, s.currentBet * 3);
  if (kind === "strong" || kind === "top pair") return call(s);
  if (outs * 0.02 + (s.street < 3 && l.callAmount < s.players[HERO].stack / 10 ? 0.05 : 0) >= price) return call(s);
  return kind === "middle pair" && price <= 0.25 ? call(s) : pass(s);
}

/** Days 17 to 23: sizes, the turn and river, big bets, bluffs, stack-to-pot. */
function week3(s: HandState): Action {
  const l = legalActions(s);
  const kind = kindOf(s);
  const board = boardOf(s);
  const others = liveSeats(s).length - 1;
  const outs = s.street < 3 ? drawOuts(s.setup.holes[HERO], board) : 0;
  const texture = textureWord(textureOf(board));
  const size = s.street === 3 || texture === "wet" ? 0.67 : texture === "medium" ? 0.55 : 0.4;
  const pot = potOf(s);
  if (l.canCheck) {
    if (kind === "very strong" || kind === "strong") return bet(s, others > 1 ? 0.7 : size);
    // Two streets with a medium hand, not three.
    if (kind === "top pair") return s.street < 3 ? bet(s, size) : bet(s, 0.4);
    if (others === 1 && outs >= 8 && s.street < 3) return bet(s, 0.5);
    if (s.street === 1 && others === 1 && madeLead(s) && texture === "dry") return bet(s, 0.33);
    return { type: "check" };
  }
  const price = l.callAmount / (pot + l.callAmount);
  const raisedMe = s.players[HERO].bet > 0;
  const deep = Math.min(s.players[HERO].stack, 400) / pot;
  if (kind === "very strong") return raiseTo(s, s.currentBet * 3);
  if (kind === "strong" || kind === "top pair") {
    if (raisedMe && s.street >= 2) return pass(s);
    if (s.street >= 2 && price > 0.3 && kind === "top pair") return pass(s);
    if (raisedMe && kind === "top pair" && deep > 1) return pass(s);
    return call(s);
  }
  const later = s.street < 3 && l.callAmount * 10 < s.players[HERO].stack ? 0.05 : 0;
  if (outs * 0.02 + later >= price) return call(s);
  return kind === "middle pair" && price <= (s.street === 1 ? 0.25 : 0.2) ? call(s) : pass(s);
}

/** Days 24 to 30: with several players, every hand moves down a step. */
function week4(s: HandState): Action {
  const others = liveSeats(s).length - 1;
  if (others < 2) return week3(s);
  const l = legalActions(s);
  const kind = kindOf(s);
  if (l.canCheck) {
    if (kind === "very strong" || kind === "strong") return bet(s, 0.75);
    return kind === "top pair" && others < 4 && s.street < 3 ? bet(s, 0.6) : { type: "check" };
  }
  const price = l.callAmount / (potOf(s) + l.callAmount);
  if (kind === "middle pair") return price <= 0.15 ? call(s) : pass(s);
  if (kind === "top pair" && s.street >= 2 && price > 0.22) return pass(s);
  return week3(s);
}

const WEEKS = [beginner, (s: HandState, r: Rng) => (s.street ? week1(s) : chart(s, r)), (s: HandState, r: Rng) => (s.street ? week2(s) : chart(s, r)),
  (s: HandState, r: Rng) => (s.street ? week3(s) : chart(s, r)), (s: HandState, r: Rng) => (s.street ? week4(s) : chart(s, r))];

const hands = Number(process.argv[2] ?? 200);
const level = Number(process.argv[3] ?? 3) as LevelId;
const only = process.argv[4] !== undefined && process.argv[4] !== "all" ? [Number(process.argv[4])] : [0, 1, 2, 3, 4];
const show = Number(process.argv[5] ?? 0);

let session: Session | null = null;
for (const week of only) {
  const rng = seededRng(99);
  const rated: RatedHand[] = [];
  const all: { d: Decision; text: string }[] = [];
  let won = 0;
  let voluntary = 0;
  for (let i = 0; i < hands; i++) {
    // A new table every 25 hands, so one odd opponent doesn't decide the result.
    if (i % 25 === 0) session = new Session(level, 1000 + i + level * 77);
    const g = session!;
    g.deal();
    while (!g.hand.done) {
      if (g.waitingForHero) g.apply(WEEKS[week](g.hand, rng));
      else g.stepOpponent();
    }
    won += g.hand.net[HERO] / 2;
    const ds = gradeHand(g.record, HERO, g.level.typical);
    if (ds.length && ds[0].street === 0 && ds[0].action.type !== "fold" && ds[0].action.type !== "check") voluntary++;
    if (ds.length) rated.push({ level, loss: ds.reduce((a, d) => a + Math.min(LOSS_CAP, d.loss), 0) });
    const names = g.seats.map((x) => x.opponent?.name ?? "You");
    for (const d of ds) all.push({ d, text: show ? `${cardsLabel(g.record.setup.holes[HERO])} | ${historyLines(g.hand, names).join("; ")}` : "" });
  }
  const loss = rated.reduce((a, r) => a + r.loss, 0) / rated.length;
  const share = (v: string) => `${Math.round((all.filter(({ d }) => d.verdict === v).length / all.length) * 100)}%`;
  const byStreet = [0, 1, 2, 3].map((st) => (all.filter(({ d }) => d.street === st).reduce((a, { d }) => a + Math.min(LOSS_CAP, d.loss), 0) / rated.length).toFixed(2));
  console.log(
    `week ${week} at level ${level}: rating ${Math.round(ratingForLoss(level, loss))}, gives up ${loss.toFixed(2)} bb a hand (by street ${byStreet.join(" ")}), ` +
    `${share("good")} good, ${share("close")} close, ${share("mistake")} mistake, ${share("big mistake")} big; plays ${Math.round((voluntary / rated.length) * 100)}%, wins ${((won / hands) * 100).toFixed(0)} bb/100`,
  );
  if (show) {
    const kinds = new Map<string, { n: number; loss: number; bad: number }>();
    for (const { d } of all) {
      const k = `street ${d.street}: ${d.action.type} instead of ${d.best.type}`;
      const x = kinds.get(k) ?? { n: 0, loss: 0, bad: 0 };
      kinds.set(k, { n: x.n + 1, loss: x.loss + Math.min(LOSS_CAP, d.loss), bad: x.bad + (d.verdict === "mistake" || d.verdict === "big mistake" ? 1 : 0) });
    }
    for (const [k, x] of [...kinds].sort((a, b) => b[1].loss - a[1].loss).slice(0, 10)) console.log(`  ${k}: ${x.n} times, ${x.loss.toFixed(1)} bb, ${x.bad} called mistakes`);
  }
  for (const { d, text } of all.sort((a, b) => b.d.loss - a.d.loss).slice(0, show)) {
    console.log(`\n  -${d.loss.toFixed(1)} ${d.verdict}, street ${d.street}: ${actionWords(d.action, d.street, d.toCall > 0)}, better ${actionWords(d.best, d.street, d.toCall > 0)}. ${d.why}\n    ${text}`);
  }
}
