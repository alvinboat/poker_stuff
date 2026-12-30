"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChipKey } from "@/components/Chips";
import { Coach, useCoach } from "@/components/Coach";
import { PokerTable } from "@/components/PokerTable";
import { DecisionNote } from "@/components/Verdict";
import { describeHand } from "@/engine/evaluate";
import type { Action, LegalActions } from "@/engine/table";
import type { SeatView, TableView } from "@/game/protocol";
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
        g.stop();
      }}
    />
  );
}

function Lobby({ onPick, error }: { onPick: (l: LevelId) => void; error: string }) {
  const p = useProgress();
  const [all, setAll] = useState(false);
  const rating = p && ratingOf(p.rated);
  const suggested = rating ? LEVELS.findLast((l) => rating >= l.rating[0])?.id ?? 1 : 1;
  const games = p ? [...p.games].reverse() : [];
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
      <p className="chip-note">From level 3 you count the pot yourself, and at levels 4 and 5 the bets too. <ChipKey /></p>
      {games.length > 0 && (
        <section>
          <h2>Recent games</h2>
          <ul className="recent">
            {(all ? games : games.slice(0, 5)).map((x) => (
              <li key={x.id}><Link href={`/review/${x.id}`}>
                <span>{new Date(x.at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span>
                <span>{levelById(x.level).name}</span>
                <span>{x.hands.length} {x.hands.length === 1 ? "hand" : "hands"}</span>
                <span>{x.net === 0 ? "Even" : `${x.net > 0 ? "+" : "−"}$${Math.abs(x.net)}`}</span>
              </Link></li>
            ))}
          </ul>
          {!all && games.length > 5 && <button type="button" className="link" onClick={() => setAll(true)}>Show all {games.length}</button>}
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
  const controls = useRef<HTMLDivElement>(null);
  const feedback = useRef<HTMLElement>(null);
  const showFeedback = finished !== null && revealed === game.handsPlayed;
  const decisionKey = `${game.handsPlayed}-${view.street}-${view.pot}`;
  const shown = showFeedback ? finished.all : view;
  const hero = view.seats[0];
  const yourTurn = view.legal !== null;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      const typing = el.tagName === "TEXTAREA" || (el instanceof HTMLInputElement && el.type !== "range");
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat || typing) return;
      const k = e.key.toLowerCase();
      if (view.done && k === "n") g.deal();
      else if (!view.done && hero.folded && (k === "s" || k === "n")) g.skip(k === "n");
      else if (view.legal) {
        if (k === "f" && !view.legal.canCheck) g.act({ type: "fold" });
        if (k === "c") g.act({ type: view.legal.canCheck ? "check" : "call" });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // The button that was just pressed is gone, so keep keyboard users at the controls.
  useEffect(() => {
    if ((yourTurn || view.done) && document.activeElement === document.body) controls.current?.focus({ preventScroll: true });
  }, [yourTurn, view.done, decisionKey]);

  useEffect(() => {
    if (!showFeedback) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    feedback.current?.scrollIntoView({ block: "nearest", behavior: calm ? "auto" : "smooth" });
  }, [showFeedback]);

  // Reloading or closing the tab mid-hand would lose the table, so the browser asks first.
  const playing = !view.done && !hero.folded;
  useEffect(() => {
    if (!playing) return;
    const ask = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", ask);
    return () => window.removeEventListener("beforeunload", ask);
  }, [playing]);

  const latest = view.log.at(-1) ?? "";
  return (
    <div className="play">
      <div className="play-bar">
        <span>Level {level.id}: {level.name}</span>
        <span className="muted">Hand {game.handsPlayed + (view.done ? 0 : 1)}</span>
        <span className="muted">{game.net === 0 ? "Even" : `${game.net > 0 ? "Up" : "Down"} $${Math.abs(game.net)}`}</span>
        {!level.help.bets && <ChipKey />}
        <button type="button" className="link" onClick={onLeave}>{game.handsPlayed ? "Leave and review" : "Leave"}</button>
      </div>
      <p className={g.error ? "news error" : "news"} role={g.error ? "alert" : "status"}>{g.error || game.notice || "\u00a0"}</p>
      <PokerTable
        view={shown} handKey={`${game.handsPlayed - (view.done ? 1 : 0)}`}
        help={{ pot: level.help.pot || view.done, bets: level.help.bets, stacks: level.id <= 2 }}
        center={view.done ? <span className="result">{resultText(view)}</span> : null}
      />
      <p className="sr-only" role="status">{view.done ? resultText(view) : yourTurn ? `${latest}. Your turn. ${view.legal!.canCheck ? "You can check." : `$${view.legal!.callAmount} to call.`}` : latest}</p>
      <p className="hand-help">{level.help.hand && !view.done && !hero.folded && hero.cards ? `You have ${describeHand([...hero.cards, ...view.board])}.` : "\u00a0"}</p>
      <div className="controls" ref={controls} tabIndex={-1}>
        {view.legal ? (
          <ActionBar key={decisionKey} legal={view.legal} view={view} help={level.help} onAct={g.act} />
        ) : view.done ? (
          <div className="row">
            <button type="button" className="primary" onClick={g.deal}>Next hand <kbd>N</kbd></button>
            <button type="button" aria-expanded={showFeedback} onClick={() => setRevealed(showFeedback ? -1 : game.handsPlayed)}>{showFeedback ? "Hide feedback" : "How did I play it?"}</button>
          </div>
        ) : hero.folded ? (
          <div className="row">
            <button type="button" onClick={() => g.skip(true)}>Skip to next hand <kbd>N</kbd></button>
            <button type="button" className="link" onClick={() => g.skip(false)}>See how it ends</button>
            <span className="muted">You folded. Watch how the others play, or skip ahead.</span>
          </div>
        ) : <span className="muted">{view.toAct >= 0 ? `${view.seats[view.toAct].name} is thinking.` : "\u00a0"}</span>}
      </div>
      {coach && level.hints && view.legal && (
        hint === decisionKey
          ? <Coach key={decisionKey} mode="hint" getFacts={g.facts} onAnswer={g.markHinted} opener="Can I have a hint?" placeholder="Ask again for the answer" />
          : <p className="hint-offer"><button type="button" className="link" onClick={() => setHint(decisionKey)}>Ask for a hint</button> <span className="muted">Using a hint keeps this hand out of your rating.</span></p>
      )}
      {showFeedback && (
        <section className="feedback" aria-label="Feedback on this hand" ref={feedback}>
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
  const rake = v.rake ? ` The house took $${v.rake}.` : "";
  const name = (s: SeatView) => (s === v.seats[0] ? "You" : s.name);
  const hand = (s: SeatView) => (v.showdown && s.cards ? ` with ${describeHand([...s.cards, ...v.board])}` : "");
  const wins = (s: SeatView) => `${name(s)} ${s === v.seats[0] ? "win" : "wins"} $${s.won}${hand(s)}`;
  if (winners.length === 1) return `${wins(winners[0])}.${rake}`;
  // Odd dollars aside, equal shares mean one pot was split.
  const even = Math.max(...winners.map((w) => w.won)) - Math.min(...winners.map((w) => w.won)) <= 1;
  if (even) {
    const names = winners.map(name);
    return `${names.slice(0, -1).join(", ")} and ${names.at(-1)} split $${winners.reduce((a, w) => a + w.won, 0)}${hand(winners[0])}.${rake}`;
  }
  return `${winners.map(wins).join(". ")}.${rake}`;
}

function ActionBar({ legal, view, help, onAct }: { legal: LegalActions; view: TableView; help: { pot: boolean; bets: boolean }; onAct: (a: Action) => boolean }) {
  const base = Math.max(...view.seats.map((s) => s.bet));
  const clamp = (x: number) => Math.max(legal.minTo, Math.min(legal.maxTo, Math.round(x)));
  const potAfterCall = view.pot + legal.callAmount;
  // A starting amount based on the pot would give the pot away, so it goes when that help does.
  const start = view.street === 0 ? (base <= view.bigBlind ? view.bigBlind * 3 : base * 3) : help.pot ? base + potAfterCall * 0.5 : legal.minTo;
  const [amount, setAmount] = useState(String(clamp(start)));
  const [sent, setSent] = useState(false);
  const value = Number(amount);
  const valid = amount.trim() !== "" && Number.isInteger(value) && value >= legal.minTo && value <= legal.maxTo;
  const send = (a: Action) => {
    if (!sent && onAct(a)) setSent(true);
  };
  const betting = base === 0;
  const presets: [string, number][] = help.pot && view.street > 0
    ? [["⅓ pot", base + potAfterCall / 3], ["½ pot", base + potAfterCall / 2], ["¾ pot", base + potAfterCall * 0.75], ["Pot", base + potAfterCall]]
    : [];
  const all = view.seats[0].stack;
  return (
    <div className="actions">
      <span className="slot">{!legal.canCheck && <button type="button" disabled={sent} onClick={() => send({ type: "fold" })}>Fold <kbd>F</kbd></button>}</span>
      <span className="slot">
        <button type="button" disabled={sent} onClick={() => send({ type: legal.canCheck ? "check" : "call" })}>
          {legal.canCheck ? "Check" : legal.callAmount === all ? `Call all in${help.bets ? ` $${all}` : ""}` : help.bets ? `Call $${legal.callAmount}` : "Call"} <kbd>C</kbd>
        </button>
      </span>
      <form className="raise" onSubmit={(e) => { e.preventDefault(); if (valid) send({ type: "raise", to: value }); }}>
        {legal.canRaise && (
          <>
            <button type="submit" className="primary" disabled={sent || !valid}>
              {valid && value === legal.maxTo ? "All in" : betting ? "Bet" : "Raise to"}{valid ? ` $${value}` : ""}
            </button>
            <label>$<input type="number" inputMode="numeric" step={1} min={legal.minTo} max={legal.maxTo} value={amount} onChange={(e) => setAmount(e.target.value)} onWheel={(e) => e.currentTarget.blur()} aria-invalid={!valid} aria-label={betting ? "Bet amount" : "Raise to amount"} /></label>
            <input type="range" min={legal.minTo} max={legal.maxTo} value={valid ? value : legal.minTo} onChange={(e) => setAmount(e.target.value)} aria-label="Amount slider" />
            <span className="presets">
              {valid ? (
                <>
                  {presets.map(([name, x]) => <button key={name} type="button" className="link" onClick={() => setAmount(String(clamp(x)))}>{name}</button>)}
                  <button type="button" className="link" onClick={() => setAmount(String(legal.maxTo))}>All in</button>
                </>
              ) : <span className="error" role="alert">Enter a whole number from ${legal.minTo} to ${legal.maxTo}.</span>}
            </span>
          </>
        )}
      </form>
    </div>
  );
}
