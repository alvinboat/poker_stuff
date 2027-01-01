"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Question } from "@/drills/question";
import { recordGameMistake, recordQuestion, withSkill } from "@/drills/schedule";
import type { Action } from "@/engine/table";
import type { TableView } from "@/game/protocol";
import { did } from "@/grading/explain";
import type { Feedback } from "@/practice/run";
import type { FromPractice, ToPractice } from "@/practice/worker";
import { updateProgress } from "@/storage/useProgress";

export interface Miss {
  view: TableView;
  /** The question, when there was one. */
  what: string;
  lines: string[];
  /** What the learner did or answered. */
  chose: string;
  note: string;
}

export interface Round {
  view: TableView;
  question: Question | null;
  feedback: Feedback | null;
  /** Hands dealt, starting at 1. */
  number: number;
  good: number;
  misses: Miss[];
  /** The key decision or question of this hand has been answered. */
  answered: boolean;
}

const PACE = 700;
const PAUSE = 800;
const SETTLE = 300;

/**
 * Runs a practice round of `count` hands. `drill` is the skill that misses should bring back in the daily mix.
 * On a table drill it's the drill itself, and every answer is kept.
 */
export function usePractice(slug: string, count: number, goal: number, drill: string | null) {
  const isDrill = drill === slug;
  const [round, setRound] = useState<Round | null>(null);
  const [state, setState] = useState<"ready" | "playing" | "done">("ready");
  const [error, setError] = useState("");
  const worker = useRef<Worker | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const changedAt = useRef(0);
  /** The next hand has been asked for, so a second press doesn't skip one. */
  const asked = useRef(false);
  const [showing, setShowing] = useState(false);

  const post = (m: ToPractice) => worker.current?.postMessage(m);
  const close = useCallback(() => {
    clearTimeout(timer.current);
    worker.current?.terminate();
    worker.current = null;
  }, []);
  useEffect(() => close, [close]);

  const receive = (data: FromPractice) => {
    if (data.type === "error") {
      asked.current = false;
      return setError(data.message);
    }
    if (data.type === "revealed") return setRound((r) => r && { ...r, view: data.view });
    if (data.type === "dealt") {
      asked.current = false;
      changedAt.current = performance.now();
      setShowing(false);
      return setRound((r) => ({
        view: data.view, question: data.question, feedback: null, answered: false,
        number: (r?.number ?? 0) + 1, good: r?.good ?? 0, misses: r?.misses ?? [],
      }));
    }
    const { feedback } = data;
    if (feedback) {
      changedAt.current = performance.now();
      if (feedback.counts && !feedback.good) {
        const now = Date.now();
        updateProgress((p) => withSkill(p, drill ?? feedback.decision.lesson.drill, (s) => recordGameMistake(s, now)));
      }
    }
    // Show each passing moment, then settle where play goes on.
    const show = (at: number) => {
      const last = at >= data.frames.length;
      setShowing(!last);
      setRound((r) => {
        if (!r) return r;
        const next = { ...r, view: last ? data.view : data.frames[at] };
        if (at > 0 || !feedback) return next;
        return {
          ...next, feedback, answered: true,
          good: r.good + (feedback.counts && feedback.good ? 1 : 0),
          misses: feedback.counts && !feedback.good ? [...r.misses, { view: r.view, what: "", lines: [], chose: `You ${did(feedback.decision.action, feedback.decision.street, feedback.decision.toCall > 0)}.`, note: feedback.note }] : r.misses,
        };
      });
      if (!last) timer.current = setTimeout(() => show(at + 1), PAUSE);
    };
    clearTimeout(timer.current);
    show(0);
  };

  const start = () => {
    close();
    setError("");
    setRound(null);
    setState("playing");
    asked.current = false;
    const w = new Worker(new URL("../../../practice/worker.ts", import.meta.url), { type: "module" });
    worker.current = w;
    w.onerror = (e) => setError(e.message || "The practice table stopped unexpectedly.");
    w.onmessage = ({ data }: MessageEvent<FromPractice>) => receive(data);
    post({ type: "start", slug, seed: (Math.random() * 2 ** 32) >>> 0 });
  };

  /** Opponents act by themselves once the learner has chosen to play on. */
  const [playingOn, setPlayingOn] = useState(false);
  const view = round?.view;
  const reading = round?.feedback != null;
  useEffect(() => {
    if (!playingOn || reading || showing || !view || view.done || view.legal || state !== "playing") return;
    const t = setTimeout(() => post({ type: "step" }), view.seats[0].folded ? PACE / 2 : PACE);
    return () => clearTimeout(t);
  }, [playingOn, reading, showing, view, state]);

  const next = () => {
    if (!round || !round.answered || asked.current) return;
    clearTimeout(timer.current);
    setPlayingOn(false);
    if (round.number >= count) {
      const share = round.good / count;
      if (!isDrill) updateProgress((p) => {
        const old = p.practice[slug];
        return { ...p, welcomed: true, practice: { ...p.practice, [slug]: { best: Math.max(old?.best ?? 0, share), rounds: (old?.rounds ?? 0) + 1 } } };
      });
      close();
      return setState("done");
    }
    asked.current = true;
    post({ type: "next" });
  };

  return {
    state, round, error, start, next, playingOn, passed: (round?.good ?? 0) >= goal,
    playOn: () => {
      setPlayingOn(true);
      setRound((r) => r && { ...r, feedback: null });
    },
    reveal: () => post({ type: "reveal" }),
    act: (action: Action): boolean => {
      if (performance.now() - changedAt.current < SETTLE || !round?.view.legal) return false;
      post({ type: "act", action });
      return true;
    },
    answer: (right: boolean, picked: string) => {
      changedAt.current = performance.now();
      const now = Date.now();
      if (isDrill) updateProgress((p) => recordQuestion(p, { drill }, right, now));
      else if (!right && drill) updateProgress((p) => withSkill(p, drill, (s) => recordGameMistake(s, now)));
      setRound((r) => r && {
        ...r, answered: true, good: r.good + (right ? 1 : 0),
        misses: right || !r.question ? r.misses : [...r.misses, {
          view: r.view, what: r.question.text, lines: r.question.lines ?? [],
          chose: `Your answer: ${picked}. Right answer: ${r.question.choices[r.question.answer]}.`, note: r.question.explain,
        }],
      });
    },
  };
}
