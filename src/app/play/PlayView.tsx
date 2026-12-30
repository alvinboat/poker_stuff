"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Coach, useCoach } from "@/components/Coach";
import { PokerTable } from "@/components/PokerTable";
import { DecisionNote } from "@/components/Verdict";
import { describeHand } from "@/engine/evaluate";
import type { Action, LegalActions } from "@/engine/table";
import type { TableView } from "@/game/protocol";
import { ratingOf } from "@/grading/rating";
import { LEVELS, levelById, type LevelId } from "@/opponents/levels";
import { useProgress } from "@/storage/useProgress";
import { useGame } from "./useGame";

export function PlayView() {
  const g = useGame();
  const router = useRouter();
  if (!g.game) return <Lobby onPick={g.start} error={g.error} />;
  const { id, handsPlayed } = g.game;
  return (
    <GameView
      g={g} game={g.game}
      onLeave={() => {
        if (handsPlayed) router.push(`/review/${id}`);
        else g.stop();
      }}
    />
  );
}

function Lobby({ onPick, error }: { onPick: (l: LevelId) => void; error: string }) {
  const p = useProgress();
  const rating = p && ratingOf(p.rated);
  const suggested = rating ? LEVELS.findLast((l) => rating >= l.rating[0])?.id ?? 1 : 1;
  const recent = p?.games.slice(-5).reverse() ?? [];
  return (
    <div className="page lobby">
      <h1>Mock game</h1>
      <p className="lead">A $1/$2 table with eight computer players. Play as long as you like and leave when you want.</p>
      {error && <p className="error" role="alert">{error}</p>}
      <ul className="levels">
        {LEVELS.map((l) => (
          <li key={l.id}>
            <button type="button" onClick={() => onPick(l.id)}>
              <span className="level-id">{l.id}</span>
              <span className="level-name"><strong>{l.name}</strong>{l.blurb}</span>
              <span className="level-facts">
                <span>Rated {l.rating[0].toLocaleString("en-US")} to {l.rating[1].toLocaleString("en-US")}</span>
                <span>On-screen help: {l.helpText.toLowerCase()}</span>
              </span>
              <span className="level-tag">{suggested === l.id ? (rating ? "Closest to your rating" : "Start here") : l.id === 3 ? "Your target" : ""}</span>
            </button>
          </li>
        ))}
      </ul>
      {recent.length > 0 && (
        <section>
          <h2>Recent games</h2>
          <ul className="recent">
            {recent.map((x) => (
              <li key={x.id}><Link href={`/review/${x.id}`}>
                <span>{new Date(x.at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span>
                <span>{levelById(x.level).name}</span>
                <span>{x.hands.length} {x.hands.length === 1 ? "hand" : "hands"}</span>
                <span>{x.net === 0 ? "Even" : `${x.net > 0 ? "+" : "−"}$${Math.abs(x.net)}`}</span>
              </Link></li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

type GameApi = ReturnType<typeof useGame>;

function GameView({ g, game, onLeave }: { g: GameApi; game: NonNullable<GameApi["game"]>; onLeave: () => void }) {
  const { view, finished } = game;
  const level = levelById(game.level);
  const coach = useCoach();
  // Panels belong to one hand and close when the next is dealt.
  const [revealed, setRevealed] = useState(-1);
  const [hint, setHint] = useState("");
  const showFeedback = finished !== null && revealed === game.handsPlayed;
  const decisionKey = `${game.handsPlayed}-${view.street}-${view.pot}`;
  const shown = showFeedback ? finished.all : view;
  const hero = view.seats[0];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat || /INPUT|TEXTAREA/.test(el.tagName)) return;
      const k = e.key.toLowerCase();
      if (view.done && k === "n") g.deal();
      else if (!view.done && hero.folded && k === "s") g.skip();
      else if (view.legal) {
        if (k === "f" && !view.legal.canCheck) g.act({ type: "fold" });
        if (k === "c") g.act({ type: view.legal.canCheck ? "check" : "call" });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div className="play">
      <div className="play-bar">
        <span>Level {level.id}: {level.name}</span>
        <span className="muted">Hand {game.handsPlayed + (view.done ? 0 : 1)}</span>
        <span className="muted">{game.net === 0 ? "Even" : `${game.net > 0 ? "Up" : "Down"} $${Math.abs(game.net)}`}</span>
        <button type="button" className="link" onClick={onLeave}>{game.handsPlayed ? "Leave and review" : "Leave"}</button>
      </div>
      {g.error && <p className="error" role="alert">{g.error}</p>}
      <PokerTable
        view={shown}
        help={{ pot: level.help.pot || view.done, bets: level.help.bets, stacks: level.id <= 2 }}
        center={view.done ? <span className="result" role="status">{resultText(view)}</span> : null}
      />
      {level.help.hand && !view.done && !hero.folded && hero.cards && (
        <p className="hand-help">You have {describeHand([...hero.cards, ...view.board])}.</p>
      )}
      <div className="controls">
        {view.legal ? (
          <ActionBar key={decisionKey} legal={view.legal} view={view} showAmounts={level.help.bets} onAct={g.act} />
        ) : view.done ? (
          <div className="row">
            <button type="button" className="primary" onClick={g.deal}>Next hand <kbd>N</kbd></button>
            <button type="button" onClick={() => setRevealed(showFeedback ? -1 : game.handsPlayed)}>{showFeedback ? "Hide feedback" : "How did I play it?"}</button>
          </div>
        ) : hero.folded ? (
          <div className="row"><span className="muted">You folded. Watch how the others play.</span><button type="button" onClick={g.skip}>Skip to the end <kbd>S</kbd></button></div>
        ) : <span className="muted" role="status">{view.seats[view.toAct]?.name} is thinking.</span>}
      </div>
      {coach && level.hints && view.legal && (
        hint === decisionKey
          ? <Coach key={decisionKey} mode="hint" getFacts={g.facts} opener="Can I have a hint?" placeholder="Ask again for the answer" />
          : <p className="hint-offer"><button type="button" className="link" onClick={() => setHint(decisionKey)}>Ask for a hint</button> <span className="muted">This hand won't count toward your rating.</span></p>
      )}
      {showFeedback && (
        <section className="feedback" aria-label="Feedback on this hand">
          {finished.decisions.length === 0
            ? <p>You didn't have a decision to make this hand.</p>
            : finished.decisions.map((d) => <DecisionNote key={d.step} d={d} />)}
        </section>
      )}
    </div>
  );
}

function resultText(v: TableView): string {
  const winners = v.seats.filter((s) => s.won > 0);
  const names = winners.map((s) => (s === v.seats[0] ? "You" : s.name));
  const rake = v.rake ? ` The house took $${v.rake}.` : "";
  if (winners.length > 1) return `${names.slice(0, -1).join(", ")} and ${names.at(-1)} ${v.showdown ? "take shares of the pot" : "win"}.${rake}`;
  const w = winners[0];
  const verb = names[0] === "You" ? "win" : "wins";
  const how = v.showdown && w.cards ? ` with ${describeHand([...w.cards, ...v.board])}` : "";
  return `${names[0]} ${verb} $${w.won}${how}.${rake}`;
}

function ActionBar({ legal, view, showAmounts, onAct }: { legal: LegalActions; view: TableView; showAmounts: boolean; onAct: (a: Action) => void }) {
  const base = Math.max(...view.seats.map((s) => s.bet));
  const clamp = (x: number) => Math.max(legal.minTo, Math.min(legal.maxTo, Math.round(x)));
  const potAfterCall = view.pot + legal.callAmount;
  const start = view.street === 0 ? (base <= view.bigBlind ? view.bigBlind * 3 : base * 3) : base + potAfterCall * 0.5;
  const [amount, setAmount] = useState(String(clamp(start)));
  const [sent, setSent] = useState(false);
  const value = Math.round(Number(amount));
  const valid = amount.trim() !== "" && value >= legal.minTo && value <= legal.maxTo;
  const send = (a: Action) => {
    if (sent) return;
    setSent(true);
    onAct(a);
  };
  const betting = base === 0;
  // Pot-sized shortcuts would give away the pot, so they go when that help does.
  const presets: [string, number][] = showAmounts && view.street > 0
    ? [["⅓ pot", base + potAfterCall / 3], ["½ pot", base + potAfterCall / 2], ["¾ pot", base + potAfterCall * 0.75], ["Pot", base + potAfterCall]]
    : [];
  return (
    <div className="actions">
      {!legal.canCheck && <button type="button" disabled={sent} onClick={() => send({ type: "fold" })}>Fold <kbd>F</kbd></button>}
      <button type="button" disabled={sent} onClick={() => send({ type: legal.canCheck ? "check" : "call" })}>
        {legal.canCheck ? "Check" : legal.callAmount === view.seats[0].stack ? "Call all in" : showAmounts ? `Call $${legal.callAmount}` : "Call"} <kbd>C</kbd>
      </button>
      {legal.canRaise && (
        <form className="raise" onSubmit={(e) => { e.preventDefault(); if (valid) send({ type: "raise", to: value }); }}>
          <button type="submit" className="primary" disabled={sent || !valid}>
            {value === legal.maxTo ? "All in" : betting ? "Bet" : "Raise to"}{valid ? ` $${value}` : ""}
          </button>
          <label>$<input type="number" inputMode="numeric" min={legal.minTo} max={legal.maxTo} value={amount} onChange={(e) => setAmount(e.target.value)} aria-label={betting ? "Bet amount" : "Raise to amount"} /></label>
          <input type="range" min={legal.minTo} max={legal.maxTo} value={valid ? value : legal.minTo} onChange={(e) => setAmount(e.target.value)} aria-label="Amount slider" />
          <span className="presets">
            {presets.map(([name, x]) => <button key={name} type="button" className="link" onClick={() => setAmount(String(clamp(x)))}>{name}</button>)}
            <button type="button" className="link" onClick={() => setAmount(String(legal.maxTo))}>All in</button>
          </span>
          {!valid && <span className="error">Enter ${legal.minTo} to ${legal.maxTo}.</span>}
        </form>
      )}
    </div>
  );
}
