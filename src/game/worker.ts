/// <reference lib="webworker" />
import { cardsLabel } from "@/engine/cards";
import { boardOf, legalActions, POSITION_NAMES, positionOf, potOf, STREET_NAMES } from "@/engine/table";
import { actionWords } from "@/grading/explain";
import { gradeDecision, gradeHand, type Decision } from "@/grading/grade";
import { levelById } from "@/opponents/levels";
import { withRules } from "@/practice/taught";
import { historyLines } from "./history";
import { framesBetween, viewOf, type FromWorker, type TableView, type ToWorker } from "./protocol";
import { HERO, Session } from "./session";

let game: Session | null = null;
/** Decisions of the current hand that are graded already. */
let graded: Decision[] = [];
const send = (m: FromWorker) => self.postMessage(m);
const names = () => game!.seats.map((s) => s.opponent?.name ?? "You");

/** Applies one move and returns the moments worth showing before the next choice. */
function play(move: () => void): TableView[] {
  const g = game!;
  const before = structuredClone(g.hand);
  move();
  return framesBetween(before, g.hand, names(), HERO);
}

function publish(frames: TableView[] = []) {
  const g = game!;
  if (!g.hand.done) return send({ type: "view", view: viewOf(g.hand, names(), HERO), frames, notice: g.notice });
  send({
    type: "finished",
    view: viewOf(g.hand, names(), HERO),
    frames,
    all: viewOf(g.hand, names(), HERO, "all"),
    hand: { record: g.record, names: names(), net: g.hand.net[HERO], hinted: false },
    decisions: withRules(g.record, gradeHand(g.record, HERO, g.level.typical, undefined, graded), g.level.typical),
    stack: g.hand.players[HERO].stack,
    boughtIn: g.boughtIn,
    styles: Object.fromEntries(g.seats.flatMap((s) => (s.opponent ? [[s.opponent.name, s.opponent.style]] : []))),
  });
}

function facts(): void {
  const g = game!;
  const s = g.hand;
  const d = gradeDecision(s, legalActions(s).canCheck ? { type: "check" } : { type: "fold" }, g.read);
  // Grade the best play itself so the explanation argues for it.
  const top = gradeDecision(s, d.best, g.read);
  send({
    type: "facts",
    facts: {
      cards: cardsLabel(s.setup.holes[HERO]),
      board: cardsLabel(boardOf(s)) || "none yet",
      position: POSITION_NAMES[positionOf(HERO, s.setup.button, s.players.length)],
      street: STREET_NAMES[s.street],
      pot: potOf(s),
      toCall: d.toCall,
      stack: s.players[HERO].stack,
      opponents: s.players.filter((p, i) => i !== HERO && !p.folded).length,
      history: historyLines(s, names()),
      best: actionWords(top.action, s.street, d.toCall > 0),
      why: top.why,
      equity: top.numbers?.equity ?? null,
      required: top.numbers && d.toCall ? top.numbers.required : null,
    },
  });
}

self.onmessage = ({ data }: MessageEvent<ToWorker>) => {
  try {
    if (data.type === "review") {
      const { typical } = levelById(data.level);
      data.records.forEach((record, hand) => {
        let decisions: Decision[] = [];
        try {
          decisions = withRules(record, gradeHand(record, HERO, typical), typical);
        } catch (e) {
          // One hand that can't be graded shouldn't hide the rest.
          console.error("Couldn’t grade a hand", e);
        }
        send({ type: "reviewed", hand, decisions });
      });
      return;
    }
    if (data.type === "start") {
      game = new Session(data.level, data.seed);
      graded = [];
      game.deal();
      return publish();
    }
    if (!game) throw new Error("No game in progress");
    const g = game;
    // Late or repeated messages are ignored, so a hand can't be finished or counted twice.
    switch (data.type) {
      case "deal":
        if (!g.hand.done) return;
        graded = [];
        g.deal();
        return publish();
      case "step":
        if (g.hand.done || g.waitingForHero) return;
        return publish(play(() => g.stepOpponent()));
      case "skip":
        if (g.hand.done || g.waitingForHero) return;
        while (!g.hand.done && !g.waitingForHero) g.stepOpponent();
        return publish();
      case "act":
        if (!g.waitingForHero) return;
        publish(play(() => g.apply(data.action)));
        // Grade it while the others act, so nothing is left to wait for when the hand ends.
        if (!g.hand.done) graded = gradeHand(g.record, HERO, g.level.typical, undefined, graded);
        return;
      case "facts":
        return g.waitingForHero ? facts() : undefined;
    }
  } catch (e) {
    send({ type: "error", message: e instanceof Error ? e.message : String(e) });
  }
};

