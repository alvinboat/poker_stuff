"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ActionBar } from "@/components/ActionBar";
import { ChipKey, LevelChip } from "@/components/Chips";
import { WeekSuit } from "@/components/Card";
import { Coach, useCoach } from "@/components/Coach";
import { PlayerNotes } from "@/components/PlayerNotes";
import { PokerTable } from "@/components/PokerTable";
import { DecisionNote } from "@/components/Verdict";
import { resultText } from "@/game/result";
import { guideText, holdingText } from "@/practice/guided";
import { ratingOf } from "@/grading/rating";
import { LEVELS, levelById, levelFor, type LevelId } from "@/opponents/levels";
import { chapterTitle, CHAPTERS, dayOf, PARTS } from "@/content/titles";
import { useProgress } from "@/storage/useProgress";
import { useGame } from "./useGame";

export function PlayView() {
  const g = useGame();
  const router = useRouter();
  if (!g.game) return <Lobby onPick={(l) => g.start(l)} error={g.error} />;
  const { id, handsPlayed, course } = g.game;
  return (
    <GameView
      g={g} game={g.game}
      onLeave={() => {
        if (course?.guided) router.push(`/guide/${course.slug}#check`);
        else if (handsPlayed) router.push(`/review/${id}`);
        g.stop();
      }}
    />
  );
}

function Lobby({ onPick, error }: { onPick: (l: LevelId) => void; error: string }) {
  const p = useProgress();
  const [all, setAll] = useState(false);
  const rating = p && ratingOf(p.rated);
  const suggested = levelFor(rating).id;
  const games = p ? [...p.games].reverse() : [];
  return (
    <div className="page lobby">
      <h1>Mock game</h1>
      <p className="lead">A $1/$2 table with eight computer players. Play as long as you like and leave when you want.</p>
      {error && <p className="error" role="alert">{error}</p>}
      <ul className="list chapters levels">
        {LEVELS.map((l) => (
          <li key={l.id}>
            <button type="button" onClick={() => onPick(l.id)}>
              <LevelChip level={l.id} />
              <span className="list-title"><strong>{l.name}</strong><small>{l.blurb}</small></span>
              <span className="list-end">
                Rated {l.rating[0].toLocaleString("en-US")} to {l.rating[1].toLocaleString("en-US")}
                {suggested === l.id && <strong>{rating ? "Closest to your rating" : "Start here"}</strong>}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <p className="after-list">Help on screen fades as you go up. Level 1 names your hand and shows the pot. From level 3 you count the pot yourself, and from level 4 the bets too.</p>
      <ChipKey />
      <section>
        <h2>Practice one idea</h2>
        <p>Every day of the guide has its own table. It deals hands about that day&rsquo;s idea and tells you how you did.</p>
        <div className="practice-list">
          {PARTS.map((week, i) => (
            <div key={week.title}>
              <h3>Week {i + 1} <WeekSuit week={i} /></h3>
              <ul>
                {week.chapters.map((c) => {
                  const best = p?.practice[c.slug]?.best;
                  return <li key={c.slug}><span className="list-number">{dayOf(c.slug)}</span><Link href={`/practice/${c.slug}`}>{c.title}</Link>{best != null && <span className="muted"> {c.slug === CHAPTERS[0].slug ? "Done" : `${Math.round(best * 100)}%`}</span>}</li>;
                })}
              </ul>
            </div>
          ))}
        </div>
      </section>
      {games.length > 0 && (
        <section>
          <h2>Recent games</h2>
          <ul className="list recent">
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

function courseResult(share: number | undefined, hands: number, aim: number): string {
  if (share === undefined) return "\u00a0";
  if (!share) return `That’s all ${hands} hands. None of your decisions were good or close. Easy folds and hands with a hint don’t count, so look at the review and play these again.`;
  const [got, want] = [share, aim].map((x) => Math.round(x * 100));
  return `That’s all ${hands} hands. ${got}% of your decisions were good or close, not counting easy folds${got >= want ? `. The aim was ${want}%.` : `. The aim is ${want}%, so look at the review before you go on.`}`;
}

type GameApi = ReturnType<typeof useGame>;

function GameView({ g, game, onLeave }: { g: GameApi; game: NonNullable<GameApi["game"]>; onLeave: () => void }) {
  const { view, finished } = game;
  const level = levelById(game.level);
  const coach = useCoach();
  // Panels belong to one hand and close when the next is dealt.
  const [revealed, setRevealed] = useState(-1);
  const [hint, setHint] = useState("");
  const [looking, setLooking] = useState("");
  const controls = useRef<HTMLDivElement>(null);
  const feedback = useRef<HTMLElement>(null);
  const notes = useRef<HTMLDivElement>(null);
  const showFeedback = finished !== null && revealed === game.handsPlayed;
  const decisionKey = `${game.handsPlayed}-${view.street}-${view.pot}`;
  const shown = showFeedback ? finished.all : view;
  const hero = view.seats[0];
  const yourTurn = view.legal !== null;
  const { course } = game;
  const guided = course?.guided ?? false;
  const p = useProgress();
  const courseDone = course !== null && view.done && game.courseHands >= course.hands;
  const lastOne = course !== null && !view.done && game.courseHands === course.hands - 1;
  // One panel at a time, so whatever was asked for is in view.
  const lookAt = (name: string) => {
    setLooking(looking === name ? "" : name);
    setRevealed(-1);
  };
  const toggleFeedback = () => {
    setRevealed(showFeedback ? -1 : game.handsPlayed);
    setLooking("");
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      const typing = el.tagName === "TEXTAREA" || (el instanceof HTMLInputElement && el.type !== "range");
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat || typing) return;
      const k = e.key.toLowerCase();
      // Enter on a button presses that button instead.
      if (view.done && (k === "n" || (k === "enter" && !el.closest("a, button, summary")))) g.deal();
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
    // The first note is enough: any further and the table leaves the screen.
    (feedback.current?.firstElementChild ?? null)?.scrollIntoView({ block: "nearest", behavior: calm ? "auto" : "smooth" });
  }, [showFeedback]);
  useEffect(() => {
    if (looking) notes.current?.scrollIntoView({ block: "nearest" });
  }, [looking]);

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
    <div className={guided ? "play guided-game" : "play"}>
      <div className="play-bar">
        <span>{course ? chapterTitle(course.slug) : `Level ${level.id}: ${level.name}`}</span>
        <span className="muted">Hand {(course ? game.courseHands : game.handsPlayed) + (view.done ? 0 : 1)}{course && ` of ${course.hands}`}</span>
        <span className="muted">{game.net === 0 ? (game.handsPlayed ? "Even so far" : "") : `${game.net > 0 ? "Up" : "Down"} $${Math.abs(game.net)}`}</span>
        {!level.help.bets && <ChipKey />}
        <button type="button" className="link" onClick={onLeave}>{game.handsPlayed && !guided ? "Leave and review" : "Leave"}</button>
      </div>
      <p className={g.error ? "news error" : "news"} role={g.error ? "alert" : "status"}>{g.error || game.notice || "\u00a0"}</p>
      <PokerTable
        view={shown} handKey={`${game.handsPlayed - (view.done ? 1 : 0)}`}
        help={{ pot: level.help.pot || view.done, bets: level.help.bets, stacks: level.id <= 2 }}
        onSeat={guided ? undefined : lookAt}
        center={view.done ? <span className="result">{resultText(view)}</span> : null}
      />
      <p className="sr-only" role="status">{view.done ? resultText(view) : yourTurn ? `${latest}. Your turn. ${view.legal!.canCheck ? "You can check." : `$${view.legal!.callAmount} to call.`}` : latest}</p>
      {guided && <p className="guided" role="status">{guideText(view)}</p>}
      {!guided && <p className="hand-help">{courseDone && game.courseHands === course.hands ? courseResult(p?.practice[course.slug]?.last, course.hands, course.aim) : level.help.hand && !view.done && !hero.folded && hero.cards ? holdingText(hero.cards, view.board) : "\u00a0"}</p>}
      <div className="controls" ref={controls} tabIndex={-1}>
        {view.legal ? (
          <ActionBar key={decisionKey} legal={view.legal} view={view} help={level.help} onAct={g.act} />
        ) : view.done ? (
          <div className="row">
            {courseDone
              ? <button type="button" className="primary" onClick={onLeave}>{guided ? "On to the quick check" : "Finish and review"}</button>
              : <button type="button" className="primary" onClick={g.deal}>Next hand <kbd>N</kbd></button>}
            {courseDone && <button type="button" onClick={g.deal}>Keep playing</button>}
            {!guided && <button type="button" aria-expanded={showFeedback} onClick={toggleFeedback}>{showFeedback ? "Hide feedback" : "How did I play it?"}</button>}
          </div>
        ) : hero.folded ? (
          <div className="row">
            <button type="button" onClick={() => g.skip(true)}>{lastOne ? "Skip to the end" : "Skip to next hand"} <kbd>N</kbd></button>
            {!lastOne && <button type="button" className="link" onClick={() => g.skip(false)}>See how it ends</button>}
            <span className="muted">Watch the others, or click a name to see how they&rsquo;ve played so far.</span>
          </div>
        ) : <span className="muted">{view.toAct >= 0 ? `${view.seats[view.toAct].name} is thinking.` : "\u00a0"}</span>}
      </div>
      {coach && level.hints && !guided && view.legal && (
        hint === decisionKey
          ? <Coach key={decisionKey} mode="hint" getFacts={g.facts} onAnswer={g.markHinted} opener="Can I have a hint?" placeholder="Ask again for the answer" />
          : <p className="hint-offer"><button type="button" className="link" onClick={() => setHint(decisionKey)}>Ask for a hint</button> <span className="muted">Using a hint keeps this hand out of your rating{course && " and the day’s aim"}.</span></p>
      )}
      {looking && view.seats.some((s) => s.name === looking) && (
        <div ref={notes} className="notes-panel">
          <PlayerNotes key={looking} name={looking} hands={game.past} read={game.reads[looking]} onRead={(r) => g.noteRead(looking, r)} onClose={() => setLooking("")} />
        </div>
      )}
      {showFeedback && (
        <section className="feedback" aria-label="Feedback on this hand" ref={feedback}>
          {finished.decisions.length === 0
            ? <p>You didn’t have a decision to make this hand.</p>
            : finished.decisions.map((d) => <DecisionNote key={d.step} d={d} />)}
        </section>
      )}
    </div>
  );
}
