/// <reference lib="webworker" />
import type { Question } from "@/drills/question";
import type { Action } from "@/engine/table";
import type { TableView } from "@/game/protocol";
import type { Spot } from "./finder";
import { PracticeRun, type Deal, type Feedback } from "./run";

export type ToPractice =
  | { type: "start"; slug: string; seed: number }
  | { type: "next" }
  | { type: "act"; action: Action }
  | { type: "step" }
  | { type: "reveal" };

export type FromPractice =
  | { type: "dealt"; view: TableView; question: Question | null }
  | { type: "moved"; view: TableView; frames: TableView[]; feedback: Feedback | null }
  | { type: "revealed"; view: TableView }
  | { type: "error"; message: string };

let run: PracticeRun | null = null;
let ready: Spot | Deal | null = null;
const send = (m: FromPractice) => self.postMessage(m);

function deal() {
  const next = ready ?? run!.prepare();
  ready = null;
  send({ type: "dealt", ...run!.place(next) });
  // Look for the following hand while this one is being thought about.
  setTimeout(() => {
    try {
      ready ??= run!.prepare();
    } catch (e) {
      console.error("Couldn’t prepare the next hand", e);
    }
  }, 60);
}

self.onmessage = ({ data }: MessageEvent<ToPractice>) => {
  try {
    if (data.type === "start") {
      run = new PracticeRun(data.slug, data.seed);
      ready = null;
      return deal();
    }
    if (!run) throw new Error("No practice table is open");
    if (data.type === "next") return deal();
    const hand = run.hand;
    if (!hand) return;
    // Late or repeated messages are ignored.
    if (data.type === "act") return hand.done || hand.toAct !== 0 ? undefined : send({ type: "moved", ...run.act(data.action) });
    if (data.type === "step") return hand.done || hand.toAct === 0 ? undefined : send({ type: "moved", ...run.step() });
    if (hand.done) send({ type: "revealed", view: run.reveal() });
  } catch (e) {
    send({ type: "error", message: e instanceof Error ? e.message : String(e) });
  }
};
