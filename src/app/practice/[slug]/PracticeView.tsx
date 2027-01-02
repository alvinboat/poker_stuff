"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { useGame } from "@/app/play/useGame";
import { ActionBar } from "@/components/ActionBar";
import { CardRow, DayCard, highFirst } from "@/components/Card";
import { ChipKey } from "@/components/Chips";
import { PokerTable } from "@/components/PokerTable";
import { QuestionCard } from "@/components/QuestionCard";
import { Annotated } from "@/components/Terms";
import { chapterTitle, CHAPTERS, dayOf, drillTitle, TABLE_DRILLS } from "@/content/titles";
import { POSITION_NAMES } from "@/engine/table";
import { resultText } from "@/game/result";
import { levelById, type LevelId } from "@/opponents/levels";
import { useProgress } from "@/storage/useProgress";
import { usePractice } from "./usePractice";

/** What the screen needs from a recipe. The rest stays in the worker. */
export interface PracticeInfo {
  slug: string;
  kind: "spots" | "quiz" | "game";
  brief: string;
  tips: string[];
  count: number;
  goal: number;
  playOn: boolean;
  level: LevelId | null;
  guided: boolean;
  /** Choosing an amount is part of the exercise, so none is filled in. */
  ownSize: boolean;
  /** No numbers on the table: count the chips. */
  bare: boolean;
}

/** Where a table belongs: a day of the guide, or the drills page. */
const homeOf = (slug: string) => dayOf(slug)
  ? { title: chapterTitle(slug), href: `/guide/${slug}`, label: `Day ${dayOf(slug)}`, drill: false }
  : { title: drillTitle(slug), href: "/drills", label: "Drills", drill: true };

export function PracticeView({ info }: { info: PracticeInfo }) {
  const p = useProgress();
  const drill = homeOf(info.slug).drill ? info.slug : CHAPTERS.find((c) => c.slug === info.slug)?.drills[0] ?? null;
  const t = usePractice(info.slug, info.count, info.goal, drill);
  if (info.kind === "game") return <GameIntro info={info} />;
  if (t.state === "playing") return <Table info={info} t={t} />;
  if (t.state === "done") return <Summary info={info} t={t} />;
  const best = p?.practice[info.slug]?.best;
  const past = p?.skills[info.slug];
  return (
    <Intro info={info} goal={`Your goal is ${info.goal} good answers out of ${info.count}.`}>
      {best !== undefined && best !== null && <p className="muted">Your best so far: {Math.round(best * info.count)} of {info.count}.</p>}
      {past && past.seen > 0 && <p className="muted">So far: {Math.round((past.right / past.seen) * 100)}% right of {past.seen}.</p>}
      <button type="button" className="primary" onClick={t.start}>Take a seat</button>
    </Intro>
  );
}

function Intro({ info, goal, children }: { info: PracticeInfo; goal: string; children: React.ReactNode }) {
  const home = homeOf(info.slug);
  return (
    <div className="page practice-intro">
      <div className="margin day-margin">
        {!home.drill && <DayCard day={dayOf(info.slug)} width={92} />}
        <p><Link href={home.href}>{home.label}</Link><br />{home.drill ? "At the table" : info.kind === "game" ? "Practice game" : "Practice table"}</p>
      </div>
      <h1>{home.title}</h1>
      <p className="lead">{info.brief}</p>
      <ul className="tips">{info.tips.map((x) => <li key={x}>{x}</li>)}</ul>
      <p>{goal}</p>
      <div className="row">{children}</div>
    </div>
  );
}

function GameIntro({ info }: { info: PracticeInfo }) {
  const p = useProgress();
  const g = useGame();
  const router = useRouter();
  const level = levelById(info.level!);
  const partial = p?.practice[info.slug]?.partial;
  const best = p?.practice[info.slug]?.best;
  return (
    <Intro
      info={info}
      goal={info.guided ? `There are ${info.count} hands.`
        : `${info.count} hands at level ${level.id}, ${level.name.toLowerCase()}. Aim for good or close on ${Math.round((info.goal / info.count) * 100)}% of your decisions, not counting easy folds. These hands count toward your rating.`}
    >
      {partial && <p className="muted">You’ve played {partial.hands} of {info.count} hands.</p>}
      {best !== undefined && best !== null && !info.guided && <p className="muted">Best so far: {Math.round(best * 100)}% good or close.</p>}
      <button
        type="button" className="primary"
        onClick={() => {
          g.start(info.level!, { slug: info.slug, hands: info.count, aim: info.goal / info.count, guided: info.guided });
          router.push("/play");
        }}
      >
        {partial ? "Carry on" : "Take a seat"}
      </button>
    </Intro>
  );
}

type Practice = ReturnType<typeof usePractice>;

function Table({ info, t }: { info: PracticeInfo; t: Practice }) {
  const { round } = t;
  const panel = useRef<HTMLDivElement>(null);
  const view = round?.view;
  const canPlayOn = Boolean(info.playOn && round?.feedback && view && !view.done && !view.seats[0].folded);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat || (el instanceof HTMLInputElement && el.type !== "range")) return;
      const k = e.key.toLowerCase();
      // Enter on a button presses that button instead.
      if ((k === "n" || (k === "enter" && !el.closest("a, button, summary"))) && round?.answered) t.next();
      else if (k === "p" && canPlayOn) t.playOn();
      else if (view?.legal && !round?.question && !round?.feedback) {
        if (k === "f" && !view.legal.canCheck) t.act({ type: "fold" });
        if (k === "c") t.act({ type: view.legal.canCheck ? "check" : "call" });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  useEffect(() => {
    if (round && document.activeElement === document.body) panel.current?.focus({ preventScroll: true });
  }, [round]);

  // There's normally room for the answer. When there isn't, bring all of it into view.
  const answered = round?.answered ?? false;
  useEffect(() => {
    if (answered) panel.current?.querySelector(".explain, .practice-feedback")?.scrollIntoView({ block: "nearest" });
  }, [answered, round?.number]);
  // Reloading would start the round again, so the browser asks first.
  const underway = (round?.number ?? 0) > 1 || answered;
  useEffect(() => {
    if (!underway) return;
    const ask = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", ask);
    return () => window.removeEventListener("beforeunload", ask);
  }, [underway]);

  if (!round || !view) {
    return <div className="play practice"><p className="dealing" role="status">{t.error || "Finding a good hand for you."}</p></div>;
  }
  const last = round.number >= info.count;
  const nextLabel = last ? "See how you did" : "Next hand";
  const { feedback } = round;
  const home = homeOf(info.slug);
  const acting = view.legal && !round.question && !feedback;
  return (
    <div className={round.question ? "play practice quiz" : "play practice"}>
      <div className="play-bar">
        <span>{home.title}</span>
        <span className="muted">{round.number} of {info.count}</span>
        <span className="muted">{round.good} right</span>
        {info.bare && <ChipKey />}
        <Link href={home.href}>{home.drill ? "Back to drills" : "Back to the lesson"}</Link>
      </div>
      {t.error && <p className="error" role="alert">{t.error}</p>}
      <PokerTable
        view={view} handKey={round.number}
        help={{ pot: !info.bare && info.slug !== "betting-rules", bets: !info.bare, stacks: !info.bare }}
        center={view.done ? <span className="result">{resultText(view)}</span> : null}
      />
      <div className="practice-panel" ref={panel} tabIndex={-1}>
        {round.question ? (
          <QuestionCard
            key={round.number} q={round.question} keys onAnswer={t.answer}
            next={round.answered && <button type="button" className="primary" onClick={t.next}>{nextLabel} <kbd>N</kbd></button>}
          />
        ) : acting ? (
          <ActionBar key={`${round.number}-${view.street}-${view.pot}`} legal={view.legal!} view={view} help={{ pot: true, bets: true }} blank={info.ownSize} onAct={t.act} />
        ) : feedback ? (
          <div className="practice-feedback" role="status">
            <p>
              <strong className={feedback.good ? "yes" : "no"}>{feedback.good ? "✓ Good." : "✗ Not this time."}</strong>{" "}
              <Annotated text={feedback.note} />
            </p>
            <div className="row">
              <button type="button" className="primary" onClick={t.next}>{nextLabel} <kbd>N</kbd></button>
              {canPlayOn && <button type="button" onClick={t.playOn}>Finish this hand <kbd>P</kbd></button>}
            </div>
          </div>
        ) : view.done ? (
          <div className="row">
            <button type="button" className="primary" onClick={t.next}>{nextLabel} <kbd>N</kbd></button>
            <button type="button" onClick={t.reveal}>Show everyone’s cards</button>
          </div>
        ) : (
          <div className="row">
            <span className="muted">{view.toAct > 0 ? `${view.seats[view.toAct].name} is thinking.` : "\u00a0"}</span>
            <button type="button" className="link" onClick={t.next}>{nextLabel}</button>
          </div>
        )}
      </div>
    </div>
  );
}

/** "Under the gun", "Button" */
const SEAT = Object.fromEntries(Object.entries(POSITION_NAMES).map(([k, v]) => [k, v[0].toUpperCase() + v.slice(1)]));

function Summary({ info, t }: { info: PracticeInfo; t: Practice }) {
  const { good, misses } = t.round!;
  const home = homeOf(info.slug);
  const days = TABLE_DRILLS.find((d) => d.id === info.slug)?.days ?? [];
  return (
    <div className="page">
      <p className="margin"><Link href={home.href}>{home.label}</Link><br />{home.title}</p>
      <h1>{good} of {info.count}</h1>
      <p className="lead">
        {t.passed ? "You reached the goal." : `The goal is ${info.goal}. Another round deals new hands. If it still feels shaky, read the ${home.drill ? "lessons" : "lesson"} again first.`}
      </p>
      {!t.passed && days.length > 0 && <p>Read again: {days.map((d, i) => <span key={d}>{i > 0 && ", "}<Link href={`/guide/${d}`}>{chapterTitle(d)}</Link></span>)}.</p>}
      <div className="row">
        {!t.passed && <button type="button" className="primary" onClick={t.start}>Play another round</button>}
        <Link className={`button${t.passed ? " primary" : ""}`} href={home.drill ? home.href : `${home.href}#check`}>{home.drill ? "Back to drills" : "On to the quick check"}</Link>
        {t.passed && <button type="button" onClick={t.start}>Play another round</button>}
      </div>
      {misses.length > 0 && (
        <section>
          <h2>Worth another look</h2>
          <ol className="misses">
            {misses.map((m, i) => (
              <li key={i}>
                {m.view.seats[0].cards && (
                  <div className="note-cards">
                    <CardRow cards={highFirst(m.view.seats[0].cards)} size="sm" />
                    {m.view.board.length > 0 && <><span className="muted">on</span><CardRow cards={m.view.board} size="sm" /></>}
                    <span className="muted">
                      {m.view.legal && m.view.street === 0 && `${SEAT[m.view.seats[0].position]}. `}Pot ${m.view.pot}{m.view.legal && m.view.legal.callAmount > 0 ? `, $${m.view.legal.callAmount} to call` : ""}
                    </span>
                  </div>
                )}
                {m.what && <p><strong>{m.what}</strong>{m.lines.length > 0 && ` ${m.lines.join(". ")}.`}</p>}
                <p>{m.chose} <Annotated text={m.note} /></p>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}
