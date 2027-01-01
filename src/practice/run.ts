/** Runs one practice table. Used by the background worker, and directly in scripts and tests. */
import { seededRng, type Rng } from "@/engine/rng";
import { legalActions, type Action } from "@/engine/table";
import type { Question } from "@/drills/question";
import { framesBetween, viewOf, type TableView } from "@/game/protocol";
import { HERO } from "@/game/session";
import { doing } from "@/grading/explain";
import { gradeDecision, type Decision } from "@/grading/grade";
import { decide } from "@/opponents/decide";
import { STYLE_NAMES, styleTraits, type Opponent } from "@/opponents/profile";
import { apply, findSpot, trySpot, type Spot } from "./finder";
import { RECIPES, type QuizRecipe, type Recipe, type SpotRecipe } from "./recipes";
import { raiseTo, TABLE_RECIPES } from "./tableDrills";

export interface Deal {
  view: TableView;
  /** The question to answer, or null when the learner should act. */
  question: Question | null;
}

export interface Feedback {
  decision: Decision;
  good: boolean;
  note: string;
  /** Only the first decision of a hand counts toward the goal. */
  counts: boolean;
}

export interface Step {
  view: TableView;
  frames: TableView[];
  feedback: Feedback | null;
}

/** Grades a decision for a practice table. The key decision is held to a higher standard than in a normal game. */
export function judge(recipe: SpotRecipe, spot: Spot, action: Action, key: boolean): Omit<Feedback, "counts"> {
  const s = spot.hand;
  const step = spot.record.actions.length;
  const decision = gradeDecision(s, action, spot.read, step);
  const judged = key ? recipe.judge?.(s, action, decision) : null;
  if (judged) return { decision, ...judged };
  const fine = decision.verdict === "good" || decision.verdict === "close";
  if (key && spot.lesson) {
    // Hands here were chosen because the lesson's rule and the best play agree.
    const { plays, because } = spot.lesson;
    // Where the lesson allows two plays, either one passes. A poor size doesn't.
    const good = plays.includes(action.type) && (fine || (action.type !== decision.best.type && plays.includes(decision.best.type)));
    if ((good && fine) || !plays.includes(decision.best.type)) return { decision, good, note: because };
    const { best } = decision;
    if (good) return { decision, good, note: `${because} ${doing(best, s.street, legalActions(s).callAmount > 0).replace(/^./, (c) => c.toUpperCase())} would earn a little more.` };
    // Name the lesson's own size, unless the numbers clearly want another.
    const taught = action.type === "raise" ? null : raiseTo(s);
    const suits = taught !== null && ["good", "close"].includes(gradeDecision(s, { type: "raise", to: taught }, spot.read, step).verdict);
    const add = best.type === "raise" ? ` About $${suits ? taught : best.to} is right.` : new RegExp(best.type, "i").test(because) ? "" : ` Here, that means ${doing(best, s.street, legalActions(s).callAmount > 0)}.`;
    return { decision, good, note: because + add };
  }
  if (fine && key && action.type !== spot.best.kind && spot.best.gap >= 0.05 && decision.best.type === spot.best.kind) {
    // A normal game would let this go. Here the point is to find the better play.
    const best = gradeDecision(s, decision.best, spot.read, step);
    const named = doing(decision.best, s.street, legalActions(s).callAmount > 0);
    return { decision, good: false, note: `This isn’t a big mistake, but ${named} is better here. ${best.why.replace(/^Close decision[^.]*\. /, "")}` };
  }
  return { decision, good: fine, note: decision.why };
}

/** Seated on purpose as a clear example of a type, rather than dealt in with everyone else. */
const isClearExample = (o: Opponent) => {
  const t = styleTraits(o.style);
  return o.traits.skill === t.skill && o.traits.looseness === t.looseness && o.traits.bluff === t.bluff;
};

export class PracticeRun {
  readonly recipe: SpotRecipe | QuizRecipe;
  private readonly rng: Rng;
  private spot: Spot | null = null;
  private decided = 0;

  /** `dealt` picks up the rotation of hand types where another run left off. */
  constructor(readonly slug: string, seed: number, private dealt = 0) {
    const recipe: Recipe | undefined = RECIPES[slug] ?? (TABLE_RECIPES as Record<string, Recipe>)[slug];
    if (!recipe || recipe.kind === "game") throw new Error(`No practice table for "${slug}"`);
    this.recipe = recipe;
    this.rng = seededRng(seed);
  }

  /** Finds the next hand without showing it, so it can be prepared while the learner is thinking. */
  prepare(): Spot | Deal {
    const r = this.recipe;
    if (r.kind === "quiz") {
      this.dealt++;
      return r.make(this.rng);
    }
    // When one kind of hand is slow to turn up, the next kind takes its place.
    for (let tries = 0; tries < r.finds.length; tries++) {
      const spot = trySpot(r.finds[this.dealt++ % r.finds.length](this.rng), this.rng, 1500, 5000);
      if (spot) return spot;
    }
    return findSpot(r.finds[this.dealt++ % r.finds.length](this.rng), this.rng);
  }

  /** Puts a prepared hand on the table. */
  place(next: Spot | Deal): Deal {
    this.decided = 0;
    if ("question" in next) {
      this.spot = null;
      return next;
    }
    this.spot = next;
    return { view: this.view(), question: null };
  }

  private view(reveal: "showdown" | "all" = "showdown"): TableView {
    const { hand, names, opponents } = this.spot!;
    const v = viewOf(hand, names, HERO, reveal);
    // Known players carry a label. Everyone else is a stranger.
    v.seats.forEach((s, i) => {
      const o = opponents[i];
      if (o && isClearExample(o)) s.note = STYLE_NAMES[o.style];
    });
    return v;
  }

  get hand() {
    return this.spot?.hand ?? null;
  }

  act(action: Action): Step {
    const spot = this.spot;
    if (!spot || spot.hand.toAct !== HERO) throw new Error("It isn’t your turn");
    const counts = this.decided++ === 0;
    const feedback = { ...judge(this.recipe as SpotRecipe, spot, action, counts), counts };
    return { ...this.move(action), feedback };
  }

  /** One opponent's turn. */
  step(): Step {
    const spot = this.spot!;
    const s = spot.hand;
    return { ...this.move(decide(s, spot.opponents[s.toAct]!.traits, spot.read, this.rng)), feedback: null };
  }

  private move(action: Action): { view: TableView; frames: TableView[] } {
    const spot = this.spot!;
    const before = structuredClone(spot.hand);
    apply(spot, action);
    return { view: this.view(), frames: framesBetween(before, spot.hand, spot.names, HERO) };
  }

  /** Everyone's cards, once the hand is over. */
  reveal(): TableView {
    return this.view("all");
  }
}
