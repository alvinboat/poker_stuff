"use client";
import { useEffect, useSyncExternalStore } from "react";
import { recordGameMistake, withSkill } from "@/drills/schedule";
import type { Action } from "@/engine/table";
import type { FromWorker, LiveFacts, SavedHand, TableView, ToWorker } from "@/game/protocol";
import type { ReadId } from "@/game/seen";
import type { Decision } from "@/grading/grade";
import { isEasyPass, rateHand } from "@/grading/rating";
import { remember } from "@/game/graded";
import type { LevelId } from "@/opponents/levels";
import type { Style } from "@/opponents/profile";
import { browserStore, type Progress } from "@/storage/progress";
import { updateProgress } from "@/storage/useProgress";

export interface FinishedHand {
  hand: SavedHand;
  decisions: Decision[];
  all: TableView;
}

/** A game that belongs to a day of the guide. */
export interface CourseGame {
  slug: string;
  /** Hands to play. */
  hands: number;
  /** Share of good or close decisions to aim for. */
  aim: number;
  /** Explains each step, and isn't graded, rated or saved. */
  guided: boolean;
}

export interface Game {
  id: string;
  level: LevelId;
  view: TableView;
  finished: FinishedHand | null;
  /** Hands completed so far. */
  handsPlayed: number;
  /** Dollars won or lost as of the last finished hand. */
  net: number;
  /** What changed at the table before this hand. */
  notice: string;
  course: CourseGame | null;
  /** Hands of a course game played so far, counting earlier sittings. */
  courseHands: number;
  /** Finished hands of this sitting, for looking back at how someone has played. */
  past: SavedHand[];
  reads: Record<string, ReadId>;
}

/** How long an opponent "thinks", in milliseconds. */
const PACE = { playing: 750, folded: 480 };
/** How long to leave the last action of a street, and each card of a run-out, on screen. */
const PAUSE = { action: 750, card: 900 };
/** Clicks and keys this soon after the choices change were meant for the previous ones. */
const SETTLE = 300;

/** Adds a hand to a course game, and records the result once all its hands are played. */
function countForCourse(p: Progress, course: CourseGame, { decisions, hand }: FinishedHand): Progress {
  const old = p.practice[course.slug] ?? { best: null, rounds: 0 };
  const before = old.partial ?? { hands: 0, good: 0, total: 0 };
  const counted = hand.hinted ? [] : decisions.filter((d) => !isEasyPass(d));
  const partial = {
    hands: before.hands + 1,
    good: before.good + counted.filter((d) => d.verdict === "good" || d.verdict === "close").length,
    total: before.total + counted.length,
  };
  const share = course.guided ? 1 : partial.total ? partial.good / partial.total : 0;
  const next = partial.hands < course.hands
    ? { ...old, partial }
    : { best: Math.max(old.best ?? 0, share), rounds: old.rounds + 1, last: share };
  return { ...p, practice: { ...p.practice, [course.slug]: next } };
}

function saveHand(id: string, level: LevelId, f: FinishedHand, net: number, course: CourseGame | null, styles: Record<string, Style>, reads: Record<string, ReadId>, counts: boolean) {
  const now = Date.now();
  updateProgress((saved) => {
    // Hands played after the last one of a course game are extra.
    const p = course && counts ? countForCourse(saved, course, f) : saved;
    if (course?.guided) return { ...p, welcomed: true };
    const old = p.games.find((g) => g.id === id);
    const game = { id, level, at: old?.at ?? now, net, hands: [...(old?.hands ?? []), f.hand], players: { ...old?.players, ...styles }, reads };
    let next = { ...p, welcomed: true, games: [...p.games.filter((g) => g.id !== id), game] };
    if (f.decisions.length && !f.hand.hinted) {
      next = { ...next, rated: [...next.rated, { ...rateHand(level, f.decisions), at: now }] };
    }
    for (const d of f.decisions) {
      if (d.verdict === "mistake" || d.verdict === "big mistake") next = withSkill(next, d.lesson.drill, (s) => recordGameMistake(s, now));
    }
    return next;
  });
}

/**
 * The game in progress. It lives outside the page, so looking something up in
 * the glossary or a lesson and coming back leaves the table as it was.
 */
class LiveGame {
  private state: { game: Game | null; error: string } = { game: null, error: "" };
  private listeners = new Set<() => void>();
  private worker: Worker | null = null;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private watchers = 0;
  private hinted = false;
  private dealNext = false;
  private changedAt = 0;
  /** Jumps to the end of the moments being shown, if any. */
  private pending: (() => void) | null = null;
  private factsWaiting: ((f: LiveFacts) => void) | null = null;

  readonly snapshot = () => this.state;
  readonly subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  };
  private set(next: Partial<LiveGame["state"]>) {
    this.state = { ...this.state, ...next };
    this.listeners.forEach((fn) => fn());
  }
  private post(m: ToWorker) {
    this.worker?.postMessage(m);
  }
  private get settled() {
    return performance.now() - this.changedAt > SETTLE;
  }

  /** Opponents only act while the table is on screen. */
  readonly watch = () => {
    this.watchers++;
    this.schedule();
    return () => {
      this.watchers--;
      if (this.watchers) return;
      clearTimeout(this.timer);
      this.pending?.();
    };
  };

  private schedule() {
    clearTimeout(this.timer);
    const view = this.state.game?.view;
    if (this.pending || !this.watchers || !view || view.done || view.legal) return;
    this.timer = setTimeout(() => this.post({ type: "step" }), view.seats[0].folded ? PACE.folded : PACE.playing);
  }

  readonly start = (level: LevelId, course: CourseGame | null = null) => {
    this.stop();
    const w = new Worker(new URL("../../game/worker.ts", import.meta.url), { type: "module" });
    this.worker = w;
    const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    const already = course ? browserStore.load().progress.practice[course.slug]?.partial?.hands ?? 0 : 0;
    this.hinted = false;
    this.dealNext = false;
    w.onerror = (e) => this.set({ error: e.message || "The game stopped unexpectedly. Your finished hands are saved." });
    w.onmessage = ({ data }: MessageEvent<FromWorker>) => this.receive(id, level, course, already, data);
    this.post({ type: "start", level, seed: (Math.random() * 2 ** 32) >>> 0 });
  };

  private receive(id: string, level: LevelId, course: CourseGame | null, already: number, data: FromWorker) {
    if (data.type === "error") return this.set({ error: data.message });
    if (data.type === "facts") {
      this.factsWaiting?.(data.facts);
      this.factsWaiting = null;
      return;
    }
    if (data.type === "reviewed") return;
    const before = this.state.game;
    let net = before?.net ?? 0;
    let finished: FinishedHand | null = null;
    if (data.type === "finished") {
      net = data.stack - data.boughtIn;
      finished = { hand: { ...data.hand, hinted: this.hinted }, decisions: data.decisions, all: data.all };
      remember(id, before?.past.length ?? 0, data.decisions);
      this.hinted = false;
      saveHand(id, level, finished, net, course, data.styles, before?.reads ?? {}, !course || (before?.courseHands ?? 0) < course.hands);
    }
    const settled: Game = {
      id, level, view: data.view, finished, net,
      handsPlayed: (before?.handsPlayed ?? 0) + (finished ? 1 : 0),
      course, courseHands: (before?.courseHands ?? already) + (finished ? 1 : 0),
      notice: data.type === "view" ? data.notice : "",
      past: finished ? [...(before?.past ?? []), finished.hand] : before?.past ?? [],
      reads: before?.reads ?? {},
    };
    this.show(before && !this.dealNext ? data.frames : [], settled);
  }

  /** Shows each passing moment for a while, then the point where play continues. */
  private show(frames: TableView[], settled: Game, at = 0) {
    clearTimeout(this.timer);
    const before = this.state.game;
    if (before && at < frames.length) {
      this.pending = () => this.show([], settled);
      this.set({ error: "", game: { ...before, view: frames[at] } });
      this.timer = setTimeout(() => this.show(frames, settled, at + 1), at === 0 ? PAUSE.action : PAUSE.card);
      return;
    }
    this.pending = null;
    const choices = (v?: TableView) => (v ? `${v.done}${v.legal ? `${v.street}${v.pot}` : ""}` : "");
    if (choices(before?.view) !== choices(settled.view)) this.changedAt = performance.now();
    this.set({ error: "", game: { ...settled, reads: before?.reads ?? settled.reads } });
    if (settled.finished && this.dealNext) {
      this.dealNext = false;
      // A course game stops after its last hand, even when that hand was folded and skipped.
      if (settled.courseHands !== settled.course?.hands) return this.post({ type: "deal" });
    }
    this.schedule();
  }

  readonly stop = () => {
    clearTimeout(this.timer);
    this.pending = null;
    this.worker?.terminate();
    this.worker = null;
    this.set({ game: null, error: "" });
  };

  /** Returns false when the click came too soon to have been meant for these choices. */
  readonly act = (action: Action): boolean => {
    if (!this.settled || !this.state.game?.view.legal) return false;
    this.post({ type: "act", action });
    return true;
  };

  readonly deal = () => {
    if (this.settled && this.state.game?.view.done) this.post({ type: "deal" });
  };

  /** Plays out the rest of a folded hand, stopping at the result or going straight to the next deal. */
  readonly skip = (toNextHand: boolean) => {
    const view = this.state.game?.view;
    if (!view || view.done || !view.seats[0].folded) return;
    clearTimeout(this.timer);
    this.dealNext = toNextHand;
    // If the hand is already over and only being shown, there's nothing left to play out.
    this.pending?.();
    if (!this.state.game?.view.done) this.post({ type: "skip" });
  };

  readonly facts = () =>
    new Promise<LiveFacts>((resolve) => {
      this.factsWaiting = resolve;
      this.post({ type: "facts" });
    });

  /** Notes what kind of player the learner thinks someone is. */
  readonly noteRead = (name: string, read: ReadId) => {
    const game = this.state.game;
    if (!game) return;
    const reads = { ...game.reads, [name]: read };
    this.set({ game: { ...game, reads } });
    updateProgress((p) => ({ ...p, games: p.games.map((g) => (g.id === game.id ? { ...g, reads } : g)) }));
  };

  /** Called once the coach has answered: the hand no longer counts toward the rating. */
  readonly markHinted = () => {
    this.hinted = true;
  };
}

const live = new LiveGame();
const NOTHING = live.snapshot();

export function useGame() {
  const { game, error } = useSyncExternalStore(live.subscribe, live.snapshot, () => NOTHING);
  useEffect(() => live.watch(), []);
  return {
    game, error,
    start: live.start, stop: live.stop, act: live.act, deal: live.deal, skip: live.skip, facts: live.facts, markHinted: live.markHinted, noteRead: live.noteRead,
  };
}
