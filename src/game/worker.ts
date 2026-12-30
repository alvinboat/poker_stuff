/// <reference lib="webworker" />
import { cardsLabel } from "@/engine/cards";
import { boardOf, legalActions, POSITION_NAMES, positionOf, potOf, STREET_NAMES } from "@/engine/table";
import { actionWords } from "@/grading/explain";
import { gradeDecision, gradeHand } from "@/grading/grade";
import { historyLines } from "./history";
import { viewOf, type FromWorker, type ToWorker } from "./protocol";
import { HERO, Session } from "./session";

let game: Session | null = null;
const send = (m: FromWorker) => self.postMessage(m);
const names = () => game!.seats.map((s) => s.opponent?.name ?? "You");

function publish() {
  const g = game!;
  if (!g.hand.done) return send({ type: "view", view: viewOf(g.hand, names(), HERO), boughtIn: g.boughtIn });
  send({
    type: "finished",
    view: viewOf(g.hand, names(), HERO),
    all: viewOf(g.hand, names(), HERO, "all"),
    hand: { record: g.record, names: names(), net: g.hand.net[HERO], hinted: false },
    decisions: gradeHand(g.record, HERO, g.level.typical),
    stack: g.hand.players[HERO].stack,
    boughtIn: g.boughtIn,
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
    if (data.type === "start") {
      game = new Session(data.level, data.seed);
      game.deal();
      return publish();
    }
    if (!game) throw new Error("No game in progress");
    switch (data.type) {
      case "deal":
        if (!game.hand.done) return;
        game.deal();
        break;
      case "step":
        if (game.hand.done || game.waitingForHero) return;
        game.stepOpponent();
        break;
      case "skip":
        while (!game.hand.done && !game.waitingForHero) game.stepOpponent();
        break;
      case "act":
        // Ignore a second click that arrives after the turn has moved on.
        if (!game.waitingForHero) return;
        game.apply(data.action);
        break;
      case "facts":
        return game.waitingForHero ? facts() : undefined;
    }
    publish();
  } catch (e) {
    send({ type: "error", message: e instanceof Error ? e.message : String(e) });
  }
};

