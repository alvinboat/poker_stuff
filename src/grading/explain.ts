import { boardOf, POSITION_NAMES, type Action, type HandState } from "@/engine/table";
import { RANKS, rankPlural } from "@/engine/cards";
import { textureOf, textureWord } from "@/strategy/board";
import type { Analysis } from "@/strategy/ev";
import { isSpeculative, type Play, type PreflopSpot } from "@/strategy/preflop";
import type { Verdict } from "./grade";

/** Where to go to work on this decision. */
export interface Lesson {
  chapter: string;
  drill: string;
}

const pct = (x: number) => `${Math.round(x * 100)}%`;
const usd = (x: number) => `$${Math.round(x)}`;

/** "pocket queens", "AK suited", "9-4 offsuit" (a dash keeps two digits from reading as one number). */
export function handWords(h: string): string {
  const digits = !/[AKQJ]/.test(h.slice(0, 2));
  const ranks = [h[0], h[1]].map((r) => (r === "T" ? "10" : r)).join(digits && h.length === 3 ? "-" : "");
  return h.length === 2 ? `pocket ${rankPlural(RANKS.indexOf(h[0]))}` : `${ranks} ${h[2] === "s" ? "suited" : "offsuit"}`;
}

export function actionWords(a: Action, street: number, facingBet: boolean): string {
  if (a.type === "raise") return facingBet || street === 0 ? `raise to ${usd(a.to)}` : `bet ${usd(a.to)}`;
  return a.type;
}

/** "folded", "raised to $24" */
export function did(a: Action, street: number, facingBet: boolean): string {
  if (a.type === "raise") return facingBet || street === 0 ? `raised to ${usd(a.to)}` : `bet ${usd(a.to)}`;
  return `${a.type}ed`;
}

/** "folding", "raising to $24" */
export function doing(a: Action, street: number, facingBet: boolean): string {
  if (a.type === "raise") return facingBet || street === 0 ? `raising to ${usd(a.to)}` : `betting ${usd(a.to)}`;
  return `${a.type}ing`;
}
const cap = (t: string) => t[0].toUpperCase() + t.slice(1);

export function explainPreflop(x: {
  hand: string; spot: PreflopSpot; answer: Play; action: Action; verdict: Verdict; borderline: boolean; bb: number; suggested: number;
}): { why: string; lesson: Lesson } {
  const { hand, spot, answer, action, verdict } = x;
  const h = cap(handWords(hand));
  const pair = hand.length === 2;
  const [is, isnt] = pair ? ["are", "aren’t"] : ["is", "isn’t"];
  const where = `from the ${POSITION_NAMES[spot.position]}`.replace("the under", "under");
  const big = spot.kind === "raised" && spot.currentBet > 5;
  const facing =
    spot.kind === "open" ? ""
    : spot.kind === "limped" ? " when others have only called"
    : spot.kind === "raised" ? ` against ${big ? "such a big raise" : "a raise"} from the ${POSITION_NAMES[spot.raiser!]}`.replace("the under", "under")
    : spot.raisedBack ? " when they raise again"
    : spot.kind === "fourBet" ? " after this many raises"
    : " against a re-raise";
  const chapter = spot.kind === "open" ? "starting-hands" : spot.kind === "limped" ? "limps-and-blinds" : "facing-raises";
  const lesson: Lesson = { chapter, drill: "starting-hands" };
  const played = action.type === "check" ? "call" : action.type;
  const free = spot.canCheck;
  const shallow = isSpeculative(hand) && spot.kind !== "open" && spot.behind < 20 * spot.toCall;

  let why: string;
  if (played === answer) {
    if (verdict === "good") {
      why = answer === "fold" ? shallow ? `${h} ${pair ? "need" : "needs"} to win a big pot when ${pair ? "they hit" : "it hits"}, and there isn’t enough money left behind for the price.` : `${h} ${isnt} strong enough to play ${where}${facing}.`
        : answer === "raise" ? `${h} ${is} a raise ${where}${facing}.`
        : free ? "Checking is free, so there’s no reason to fold, and this hand isn’t strong enough to raise."
        : `${h} ${is} good enough to call ${where}${facing}, but not to raise.`;
    } else {
      why = action.type === "raise" && action.to < x.suggested
        ? `Raising is right, but this size gives everyone a cheap look. About ${usd(x.suggested)} is standard here.`
        : `Raising is right, but this is much bigger than you need. Weaker hands fold and only strong ones call. About ${usd(x.suggested)} is standard here.`;
    }
  } else if (x.borderline) {
    why = `This one is borderline. The chart says ${answer === "call" && free ? "check" : answer} with ${handWords(hand)} ${where}, but it’s close.`;
  } else if (free && played === "fold") {
    why = "Checking is free here, so folding gives up a chance to win for nothing.";
  } else if (answer === "fold") {
    why = shallow && spot.kind === "raised"
      ? `${h} rarely ${pair ? "win" : "wins"} without improving. ${pair ? "They need" : "It needs"} to win a big pot when ${pair ? "they do" : "it does"}, and there isn’t enough money left behind for this price.`
      : `${h} ${is} too weak to play ${where}${facing}. ${spot.kind === "open" && played === "call" ? "Just calling is no safer: it can’t win the blinds, and it invites everyone in."
        : pair ? "They rarely win without making three of a kind."
        : spot.kind === "open" || spot.kind === "limped" ? "It will often be beaten by a better version of the same hand." : "Whoever raised usually has something better."}`;
  } else if (answer === "raise") {
    why = played === "fold" ? `${h} ${is} too strong to fold ${where}${facing}. Raise.`
      : `${h} ${is} strong enough to raise ${where}${facing}. Just calling lets weaker hands in cheaply and builds a smaller pot for you.`;
  } else {
    why = played === "fold" ? `${h} ${is} good enough to call ${where}${facing}.${spot.kind === "fourBet" ? " But many players only raise again with aces or kings, and against them folding is right." : ""}`
      : `${h} ${pair ? "play" : "plays"} better as a ${free ? "check" : "call"} ${where}${facing}. Raising mostly gets called by hands that beat ${pair ? "them" : "it"}.`;
  }
  return { why, lesson };
}

export function explainAllIn({ equity, required, near }: { equity: number; required: number; near: boolean }): { why: string; lesson: Lesson } {
  const lesson: Lesson = { chapter: "pot-odds", drill: "pot-odds" };
  const facts = `No more betting is possible after a call, so only the price matters. You win about ${pct(equity)} of the time against the hands they’re likely to hold, and you need ${pct(required)} at this price`;
  return { lesson, why: near ? `${facts}. That’s too close to call either choice wrong.` : equity > required ? `${facts}, so calling makes money.` : `${facts}, so folding saves money.` };
}

/** The day of the course that teaches this kind of decision. */
function lessonFor(s: HandState, x: { facing: boolean; strong: boolean; drawing: boolean; opponents: number; required: number }): Lesson {
  if (x.facing) {
    const chapter = x.drawing ? (x.required > 0.22 ? "expected-value" : "pot-odds")
      : s.street === 1 ? "flop-facing-a-bet"
      : x.required > 0.26 ? "facing-big-bets" : "pot-odds";
    return { chapter, drill: "pot-odds" };
  }
  const chapter = s.street === 1 ? (raisedFirst(s) ? "flop-with-the-lead" : "why-you-bet") : s.street === 2 ? "turn-play" : "turn-and-river";
  if (x.strong) return { chapter, drill: "bet-sizing" };
  return { chapter: x.opponents > 2 ? "multiway" : s.street === 1 ? chapter : "bluffing", drill: "bluff-or-give-up" };
}

/** Whether the player to act made the last raise before the flop. */
function raisedFirst(s: HandState): boolean {
  const flop = s.events.findIndex((e) => e.type === "street");
  const raises = s.events.slice(0, flop).filter((e) => e.type === "action" && e.action === "raise");
  const last = raises[raises.length - 1];
  return last?.type === "action" && last.seat === s.toAct;
}

/** Says how often balanced play takes each action, and what that means for the choice made. */
export function explainBalanced({ s, action, verdict, often, gap, analysis: a }: {
  s: HandState; action: Action; verdict: Verdict; often: (type: Action["type"]) => number; gap: number; analysis: Analysis;
}): { why: string; lesson: Lesson } {
  const facing = a.toCall > 0;
  const lesson = lessonFor(s, { facing, strong: a.equity > 0.6, drawing: s.street < 3 && a.draw > 0.15, opponents: 1, required: a.required });
  const verb = { fold: "folds", check: "checks", call: "calls", raise: facing ? "raises" : "bets" };
  const plays = (["raise", "call", "check", "fold"] as const).map((t) => ({ t, x: often(t) })).filter((p) => p.x >= 0.05).sort((p, q) => q.x - p.x);
  const mix = plays.length === 1 ? `Balanced play nearly always ${verb[plays[0].t]} here.`
    : `Balanced play ${plays.map((p) => `${verb[p.t]} ${pct(p.x)}`).join(", ").replace(/, ([^,]*)$/, " and $1")} of the time with this hand.`;
  const odds = facing ? ` You ${a.equity < 0.01 ? "almost never win" : `win about ${pct(a.equity)} of the time`} against the hands they’re likely to hold, and a call needs ${pct(a.required)}.` : "";
  if (verdict === "good") return { lesson, why: `${mix}${plays.length > 1 && often(action.type) < 0.9 ? " When it mixes, the choices earn about the same." : ""}${odds}` };
  const cost = Math.round(gap);
  return { lesson, why: `${mix} ${cap(doing(action, s.street, facing))} gives up ${cost < 1 ? "less than a dollar" : `about ${usd(cost)}`} on average.${odds}` };
}

export function explainPostflop(x: {
  s: HandState; action: Action; best: Action; verdict: Verdict; debatable: boolean; analysis: Analysis;
  /** How often balanced play does the same with this kind of hand. 0 when unknown. */
  often: number;
}): { why: string; lesson: Lesson } {
  const { s, action, best, verdict, debatable, often, analysis: a } = x;
  const facing = a.toCall > 0;
  const river = s.street === 3;
  const at = (act: Action) => a.options.findIndex((o) => o.action.type === act.type && (act.type !== "raise" || (o.action as { to: number }).to === act.to));
  const foldFor = (act: Action) => a.foldChance[at(act)] ?? 0;
  const calledFor = (act: Action) => a.calledEquity[at(act)] ?? 0;
  const win = `You ${a.equity < 0.01 ? "almost never win" : `win about ${pct(a.equity)} of the time`} against the hands they’re likely to hold`;
  const needs = `you need ${pct(a.required)} at this price`;
  const enough = a.equity >= a.required;
  const better = cap(doing(best, s.street, facing));
  const alone = a.opponents === 1;
  const folds = (f: number) => (alone ? `your opponent folds about ${pct(f)} of the time` : `everyone folds about ${pct(f)} of the time`);
  const wontFold = (f: number) => f < 0.05 ? (alone ? "Your opponent is very unlikely to fold" : "Someone will nearly always call")
    : `${alone ? "Your opponent folds" : "Everyone folds"} only about ${pct(f)} of the time`;
  const strong = a.equity > (alone ? 0.6 : 0.45);
  const wet = textureWord(textureOf(boardOf(s))) !== "dry";
  const sameType = action.type === best.type;

  let lesson = lessonFor(s, { facing, strong, drawing: !river && a.draw > 0.15, opponents: a.opponents, required: a.required });

  /** Why betting or raising earns money. Folds are only the reason when there are enough of them. */
  const pressure = (act: Action): string => {
    const f = foldFor(act);
    const called = calledFor(act);
    if (f >= 0.25) return `because ${folds(f)}${a.draw >= 0.1 ? ", and you can still improve when called" : ""}`;
    if (called < 0.2 && a.draw < 0.1) return `because ${folds(f)}, and this size risks little compared with the pot`;
    if (a.draw >= 0.1) return `because you win about ${pct(called)} of the time when called, counting the cards that improve you, and some hands fold`;
    return `because hands you beat will call, and you still win about ${pct(called)} of the time when they do`;
  };

  /** The case for what they did. */
  const reason = (): string => {
    switch (action.type) {
      case "fold":
        if (!enough) return `${win}, and ${needs}, so folding saves money.`;
        return a.final ? `${win}, and ${needs}. That’s almost exactly break-even.`
          : `${win}, and ${needs}. That looks like enough, but more bets are coming and you won’t always reach the showdown.`;
      case "call":
        if (enough) return `${win}, and ${needs}, so calling makes money.`;
        return a.final ? `${win}, and ${needs}. That’s almost exactly break-even.`
          : `${win}, a little less than the ${pct(a.required)} you need at this price. What you can win later, when you improve, about makes up the difference.`;
      case "check":
        return strong ? `${win}. Checking keeps weaker hands in, and a bet wouldn’t gain much more.`
          : a.made > 0.6 && a.equity > 0.2 ? `${win}. Your hand has some value, so a cheap showdown is a good result.`
          : `${win}. A bet wouldn’t make enough better hands fold, so checking is right.`;
      case "raise": {
        const called = calledFor(action);
        if (called > (alone ? 0.5 : 0.4)) return `Even when called, you win about ${pct(called)} of the time, so ${facing ? "raising" : "betting"} gets paid by weaker hands.`;
        return `This works ${a.draw < 0.1 && a.made < 0.5 ? "as a bluff " : ""}${pressure(action)}.`;
      }
    }
  };

  const verb = { fold: "folds", check: "checks", call: "calls", raise: facing ? "raises" : "bets" }[action.type];
  const habit = !often ? "" : ` Balanced play ${often > 0.92 ? `nearly always ${verb}` : `${verb} about ${pct(Math.round(often * 20) / 20)} of the time`} with a hand like this.`;

  if (verdict === "good") return { why: reason() + habit, lesson };
  if (verdict === "close") {
    if (sameType && action.type === "raise" && debatable && actionWords(action, s.street, facing) !== actionWords(best, s.street, facing)) {
      const bigger = (best as { to: number }).to > (action as { to: number }).to;
      return { lesson: { chapter: "bet-sizing", drill: "bet-sizing" }, why: `The size is fine. ${better} might earn a little more, because ${bigger ? "weaker hands here will often pay it" : "it risks less and keeps more weaker hands in"}.` };
    }
    if (!sameType && habit) return { lesson, why: `${cap(doing(action, s.street, facing))} is a sound choice.${habit} ${better} may earn a little more against the hands they’re likely to hold.` };
    if (!sameType && debatable) return { lesson, why: `${cap(doing(action, s.street, facing))} is a sound choice. ${better} may earn a little more, but it’s too close to be sure.` };
    if (!sameType) return { lesson, why: `Close decision, with ${doing(best, s.street, facing)} perhaps slightly better. ${win}${facing ? `, and ${needs}` : ""}.` };
    return { lesson, why: `Close decision: more than one play is worth nearly the same here. ${reason()}${habit}` };
  }

  let why: string;
  if (action.type === "fold") {
    why = enough ? `${win}, but ${needs.replace("need", "only need")}. Folding gives up money. ${better} is better.`
      : `${win}, and ${needs}. That’s a little short, but you can win more later when you improve. ${better} is better.`;
  } else if (action.type === "call" && best.type === "fold") {
    why = enough ? `${win}, and ${needs}. That looks like enough, but you’d often have to give up when they bet again. Over time this call loses money.`
      : `${win}, but ${needs}. Over time this call loses money.`;
  } else if (action.type === "call") {
    why = strong ? `${win}, which is strong enough to raise. Calling misses the chance to win more. ${better} is better.`
      : `${better} does better ${pressure(best)}.`;
  } else if (action.type === "check") {
    why = !strong ? `${better} is better ${pressure(best)}.`
      : river ? `${win}, and this is your last chance to get paid. ${better} is better.`
      : `${win}. Checking ${wet ? "lets them see the next card for free" : "misses a chance to be paid by weaker hands"}. ${better} is better.`;
  } else if (best.type === "raise") {
    const small = best.to > action.to;
    why = small
      ? `The idea is right, but the size is too small. ${better} earns more from weaker hands${!river && wet ? " and makes draws pay" : ""}.`
      : `The idea is right, but the size is too big. ${better} risks less and gets called by more hands you beat.`;
    lesson = { chapter: "bet-sizing", drill: "bet-sizing" };
  } else {
    why = strong
      ? `${win}, but only about ${pct(calledFor(action))} when they call this ${facing ? "raise" : "bet"}, because mostly better hands stay in. ${better} does better.`
      : `${wontFold(foldFor(action))}, and you’re usually behind when called. ${better} does better.`;
    if (!strong) lesson = { chapter: "bluffing", drill: "bluff-or-give-up" };
  }
  return { why, lesson };
}
