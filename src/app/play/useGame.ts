"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { recordGameMistake, withSkill } from "@/drills/schedule";
import type { Action } from "@/engine/table";
import type { FromWorker, LiveFacts, SavedHand, TableView, ToWorker } from "@/game/protocol";
import type { Decision } from "@/grading/grade";
import { LOSS_CAP } from "@/grading/rating";
import type { LevelId } from "@/opponents/levels";
import { updateProgress } from "@/storage/useProgress";

export interface FinishedHand {
  hand: SavedHand;
  decisions: Decision[];
  all: TableView;
}

export interface Game {
  id: string;
  level: LevelId;
  view: TableView;
  finished: FinishedHand | null;
  handsPlayed: number;
  boughtIn: number;
  net: number;
}

/** How long an opponent "thinks", in milliseconds. */
const PACE = { playing: 750, folded: 260 };

function saveHand(id: string, level: LevelId, f: FinishedHand, net: number) {
  const now = Date.now();
  updateProgress((p) => {
    const old = p.games.find((g) => g.id === id);
    const game = { id, level, at: old?.at ?? now, net, hands: [...(old?.hands ?? []), f.hand] };
    let next = { ...p, welcomed: true, games: [...p.games.filter((g) => g.id !== id), game] };
    if (f.decisions.length && !f.hand.hinted) {
      const loss = f.decisions.reduce((a, d) => a + Math.min(LOSS_CAP, d.loss), 0);
      next = { ...next, rated: [...next.rated, { level, loss, at: now }] };
    }
    for (const d of f.decisions) {
      if (d.verdict === "mistake" || d.verdict === "big mistake") next = withSkill(next, d.lesson.drill, (s) => recordGameMistake(s, now));
    }
    return next;
  });
}

export function useGame() {
  const worker = useRef<Worker | null>(null);
  const [game, setGame] = useState<Game | null>(null);
  const [error, setError] = useState("");
  const hinted = useRef(false);
  const current = useRef<{ id: string; level: LevelId } | null>(null);
  const factsWaiting = useRef<((f: LiveFacts) => void) | null>(null);
  const post = (m: ToWorker) => worker.current?.postMessage(m);

  const stop = useCallback(() => {
    worker.current?.terminate();
    worker.current = null;
    current.current = null;
    setGame(null);
  }, []);
  useEffect(() => () => worker.current?.terminate(), []);

  const start = useCallback((level: LevelId) => {
    worker.current?.terminate();
    const w = new Worker(new URL("../../game/worker.ts", import.meta.url), { type: "module" });
    worker.current = w;
    const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    current.current = { id, level };
    hinted.current = false;
    setError("");
    w.onerror = (e) => setError(e.message || "The game stopped unexpectedly.");
    w.onmessage = ({ data }: MessageEvent<FromWorker>) => {
      if (data.type === "error") return setError(data.message);
      if (data.type === "facts") {
        factsWaiting.current?.(data.facts);
        factsWaiting.current = null;
        return;
      }
      const net = (data.type === "finished" ? data.stack : data.view.seats[0].stack + data.view.seats[0].bet) - data.boughtIn;
      let finished: FinishedHand | null = null;
      if (data.type === "finished") {
        finished = { hand: { ...data.hand, hinted: hinted.current }, decisions: data.decisions, all: data.all };
        hinted.current = false;
        saveHand(id, level, finished, net);
      }
      setGame((g) => ({
        id, level, view: data.view, finished, boughtIn: data.boughtIn,
        handsPlayed: (g?.id === id ? g.handsPlayed : 0) + (finished ? 1 : 0), net,
      }));
    };
    w.postMessage({ type: "start", level, seed: (Math.random() * 2 ** 32) >>> 0 } satisfies ToWorker);
  }, []);

  // Opponents act one at a time so you can follow along.
  const view = game?.view;
  useEffect(() => {
    if (!view || view.done || view.legal) return;
    const t = setTimeout(() => post({ type: "step" }), view.seats[0].folded ? PACE.folded : PACE.playing);
    return () => clearTimeout(t);
  }, [view]);

  return {
    game, error, start, stop,
    act: (action: Action) => post({ type: "act", action }),
    deal: () => post({ type: "deal" }),
    skip: () => post({ type: "skip" }),
    /** Facts for the coach. Asking marks the hand as hinted, so it won't be rated. */
    facts: () => new Promise<LiveFacts>((resolve) => {
      hinted.current = true;
      factsWaiting.current = resolve;
      post({ type: "facts" });
    }),
  };
}
