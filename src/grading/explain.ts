import { boardOf, POSITION_NAMES, type Action, type HandState } from "@/engine/table";
import { textureOf, textureWord } from "@/strategy/board";
import type { Analysis } from "@/strategy/ev";
import type { PreflopSpot } from "@/strategy/preflop";
import type { Verdict } from "./grade";

/** Where to go to work on this decision. */
export interface Lesson {
  chapter: string;
  drill: string;
}

const pct = (x: number) => `${Math.round(x * 100)}%`;
const usd = (x: number) => `$${Math.round(x)}`;

/** "pocket QQ", "AK suited", "9-4 offsuit" (a dash keeps two digits from reading as one number). */
export function handWords(h: string): string {
  const digits = !/[AKQJ]/.test(h.slice(0, 2));
  const ranks = [h[0], h[1]].map((r) => (r === "T" ? "10" : r)).join(digits && h.length === 3 ? "-" : "");
  return h.length === 2 ? `pocket ${ranks}` : `${ranks} ${h[2] === "s" ? "suited" : "offsuit"}`;
}

export function actionWords(a: Action, street: number, facingBet: boolean): string {
  if (a.type === "raise") return facingBet || street === 0 ? `raise to ${usd(a.to)}` : `bet ${usd(a.to)}`;
  return a.type;
}

export function explainPreflop(x: {
  hand: string; spot: PreflopSpot; answer: "fold" | "call" | "raise"; action: Action; verdict: Verdict; bb: number; suggested: number;
}): { why: string; lesson: Lesson } {
  const { hand, spot, answer, action, verdict } = x;
  const h = handWords(hand);
  const where = `from the ${POSITION_NAMES[spot.position]}`.replace("the under", "under");
  const facing =
    spot.kind === "open" ? "when everyone has folded to you"
    : spot.kind === "limped" ? "when others have only called"
    : spot.kind === "raised" ? `against a raise from the ${POSITION_NAMES[spot.raiser!]}`.replace("the under", "under")
    : spot.kind === "fourBet" ? "after this many raises"
    : "against a re-raise";
  const lesson: Lesson = { chapter: spot.kind === "open" || answer === "fold" ? "starting-hands" : "position", drill: "starting-hands" };
  const played = action.type === "check" ? "call" : action.type;
  const say = answer === "call" && spot.canCheck ? "check" : answer;

  let why: string;
  if (played === answer) {
    if (verdict === "good") {
      why = answer === "fold" ? `${cap(h)} isn't strong enough to play ${where} ${facing}.`
        : answer === "raise" ? `${cap(h)} is a raise ${where} ${facing}.`
        : say === "check" ? "Checking is free, so there's no reason to fold, and this hand isn't strong enough to raise."
        : `${cap(h)} is good enough to call ${where} ${facing}, but not to raise.`;
    } else {
      const small = action.type === "raise" && action.to < x.suggested;
      why = small
        ? `Raising is right, but this size gives everyone a cheap look. About ${usd(x.suggested)} is standard here.`
        : `Raising is right, but this is much bigger than you need. Weaker hands fold and only strong ones call. About ${usd(x.suggested)} is standard here.`;
    }
  } else if (verdict === "close") {
    why = `This one is borderline. The chart says ${say} with ${h} ${where}, but one seat over it would agree with you.`;
  } else if (answer === "fold") {
    why = `${cap(h)} is too weak to play ${where} ${facing}. ${spot.kind === "open" || spot.kind === "limped"
      ? "It will often be beaten by a better version of the same hand." : "Whoever raised usually has something better."}`;
  } else if (answer === "raise") {
    why = played === "fold" ? `${cap(h)} is too strong to fold ${where} ${facing}. Raise it.`
      : `${cap(h)} is strong enough to raise ${where} ${facing}. Just calling lets weaker hands in cheaply and builds a smaller pot for you.`;
  } else {
    why = played === "fold"
      ? say === "check" ? "Checking is free here, so folding gives up a chance to win for nothing." : `${cap(h)} is good enough to call ${where} ${facing}.`
      : `${cap(h)} plays better as a ${say} ${where} ${facing}. Raising mostly gets called by hands that beat it.`;
  }
  return { why, lesson };
}

const cap = (t: string) => t[0].toUpperCase() + t.slice(1);

export function explainPostflop(x: {
  s: HandState; action: Action; best: Action; verdict: Verdict; analysis: Analysis;
}): { why: string; lesson: Lesson } {
  const { s, action, best, verdict, analysis: a } = x;
  const facing = a.toCall > 0;
  const foldFor = (act: Action) => {
    const i = a.options.findIndex((o) => o.action.type === act.type && (act.type !== "raise" || (o.action as { to: number }).to === act.to));
    return i >= 0 ? a.foldChance[i] : 0;
  };
  const win = `You win about ${pct(a.equity)} of the time against the hands they're likely to hold`;
  const price = `the price needs ${pct(a.required)}`;
  const bestText = actionWords(best, s.street, facing);
  const them = a.opponents === 1 ? "your opponent folds" : "everyone folds";
  const strong = a.equity > (a.opponents === 1 ? 0.6 : 0.45);

  let lesson: Lesson;
  if (facing) lesson = { chapter: s.street < 3 && a.draw > 0.15 ? "expected-value" : "pot-odds", drill: "pot-odds" };
  else if (strong) lesson = { chapter: "bet-sizing", drill: "bet-sizing" };
  else lesson = { chapter: "bluffing", drill: "bluff-or-give-up" };

  let why: string;
  if (verdict === "good" || (verdict === "close" && same(action, best))) {
    if (action.type === "fold") why = `${win}, and ${price}, so folding saves money.`;
    else if (action.type === "call") why = `${win}, and ${price}, so calling makes money.`;
    else if (action.type === "check") {
      why = strong ? `${win}. Checking keeps weaker hands in, and a bet wouldn't gain much more.`
        : `${win}. A bet wouldn't make enough better hands fold, so checking is right.`;
    } else {
      why = strong ? `${win}, so ${facing ? "raising" : "betting"} gets paid by weaker hands.`
        : `This works because ${them} about ${pct(foldFor(action))} of the time, and you can still improve when called.`;
      if (!strong && a.draw < 0.1) why = `This works as a bluff because ${them} about ${pct(foldFor(action))} of the time.`;
    }
    if (verdict === "close") why = `Close decision: more than one play is worth nearly the same here. ${why}`;
  } else if (action.type === "fold") {
    why = `${win}, but ${price}. Folding gives up money; ${bestText} is better.`;
  } else if (action.type === "call" && best.type === "fold") {
    why = `${win}, but ${price}. Over time this call loses money.`;
  } else if (action.type === "call") {
    why = strong ? `${win}, which is strong enough to raise. Calling misses the chance to win more; ${bestText}.`
      : `Raising does better because ${them} about ${pct(foldFor(best))} of the time.`;
  } else if (action.type === "check") {
    why = strong ? `${win}. Checking lets them see the next card for free. ${cap(bestText)} and let weaker hands pay.`
      : `A bet would take this pot often enough: ${them} about ${pct(foldFor(best))} of the time.`;
    if (strong && s.street === 3) why = `${win}, and this is your last chance to get paid. ${cap(bestText)}.`;
  } else if (best.type === "raise") {
    const small = best.to > action.to;
    const texture = textureWord(textureOf(boardOf(s)));
    why = small
      ? `The idea is right, but the size is too small. On this ${texture} board, ${bestText} earns more from weaker hands and charges draws.`
      : `The idea is right, but the size is too big. ${cap(bestText)} risks less and gets called by more hands you beat.`;
    lesson = { chapter: "bet-sizing", drill: "bet-sizing" };
  } else {
    const f = foldFor(action);
    why = strong
      ? `${win}, but after this ${facing ? "raise" : "bet"} mostly better hands stay in. ${cap(bestText)} does better.`
      : `${cap(them)} only about ${pct(f)} of the time, and you're usually behind when called. ${cap(bestText)} does better.`;
    if (!strong) lesson = { chapter: "bluffing", drill: "bluff-or-give-up" };
  }
  return { why, lesson };
}

const same = (a: Action, b: Action) => a.type === b.type && (a.type !== "raise" || a.to === (b as { to: number }).to);
