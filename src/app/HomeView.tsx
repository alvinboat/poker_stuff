"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { CardRow, DayCard, WeekSuit } from "@/components/Card";
import { RatingChart } from "@/components/RatingChart";
import { CHAPTERS, dayOf, PARTS } from "@/content/titles";
import { dueDrills, MIX_SIZE, openDrills } from "@/drills/mix";
import { parseCards } from "@/engine/cards";
import { MIN_HANDS, ratingOf } from "@/grading/rating";
import { levelFor } from "@/opponents/levels";
import { emptyProgress, parseProgress } from "@/storage/progress";
import { updateProgress, useProgress } from "@/storage/useProgress";

export function HomeView() {
  const p = useProgress();
  const [now] = useState(() => Date.now());
  // Kept here because restoring a file swaps the welcome page for the home page.
  const [message, setMessage] = useState("");
  if (!p) return <div className="page" aria-busy="true" />;

  const started = p.welcomed || p.games.length > 0 || Object.keys(p.skills).length > 0 || Object.keys(p.lessons).length > 0;
  if (!started) {
    const welcome = () => updateProgress((x) => ({ ...x, welcomed: true }));
    return (
      <div className="page welcome">
        <h1>Learn Texas Hold’em from the first deal to balanced play</h1>
        <p className="lead">
          A course for complete beginners, laid out like a deck of thirty cards. Each day you turn one over: a lesson, a practice table
          that deals you hands about it, and a short check. Allow 40 to 60 minutes a day.
        </p>
        <Streets />
        <div className="row">
          <Link className="button primary" href="/guide/how-a-hand-works" onClick={welcome}>Start day 1</Link>
          <button type="button" className="link" onClick={welcome}>Look around first</button>
        </div>
        <ol className="list contents">
          {PARTS.map((week, i) => (
            <li key={week.title}>
              <p className="margin">Week {i + 1} <WeekSuit week={i} /></p>
              <div><strong>{week.title}</strong><span>{week.goal}</span></div>
              <DayCard day={dayOf(week.chapters[week.chapters.length - 1].slug)} width={54} />
            </li>
          ))}
        </ol>
        <ProgressFile message={message} setMessage={setMessage} />
      </div>
    );
  }

  const next = CHAPTERS.find((c) => !p.lessons[c.slug]?.done);
  const mix = openDrills(p).length > 0;
  const due = dueDrills(p, now).length;
  const rating = ratingOf(p.rated);

  return (
    <div className="page home">
      {next ? (
        <>
          <div className="margin day-margin">
            <DayCard day={dayOf(next.slug)} width={92} />
            <p>Day {dayOf(next.slug)} of {CHAPTERS.length}<br />About {next.minutes} minutes</p>
          </div>
          <h1>{next.title}</h1>
          <p className="lead">{next.about}.</p>
          <ol className="steps">
            {dayOf(next.slug) > 1 && <li><Link href={`/guide/${next.slug}`}>Warm up</Link></li>}
            <li><Link href={`/guide/${next.slug}`}>Lesson</Link></li>
            <li className={p.practice[next.slug]?.best != null ? "done" : ""}><Link href={`/practice/${next.slug}`}>{next.slug.endsWith("-game") || next.slug === "your-first-session" ? "Practice game" : "Practice table"}</Link></li>
            <li><Link href={`/guide/${next.slug}#check`}>Quick check</Link></li>
          </ol>
          <div className="row">
            <Link className="button primary" href={`/guide/${next.slug}`}>Open day {dayOf(next.slug)}</Link>
          </div>
        </>
      ) : (
        <>
          <p className="margin">Course finished</p>
          <h1>All thirty days done</h1>
          <p className="lead">Every card is face up. What’s left is playing hands, and looking at them again the next day.</p>
          <Link className="button primary" href="/play">Play a mock game</Link>
        </>
      )}
      <Deck done={(slug) => Boolean(p.lessons[slug]?.done)} next={next?.slug} />
      <ul className="list rows">
        <li>
          <Link href={mix ? "/drills/daily" : "/drills"}>
            <strong>{mix ? "Daily mix" : "Drills"}</strong>
            <span>{!mix ? "Ten questions on one skill, or at a real table. After day 2, a daily mix starts here." : due > 0 ? `${MIX_SIZE} questions. ${due === 1 ? "One skill is" : `${due} skills are`} due for practice.` : `${MIX_SIZE} questions. Nothing is due, but a short set still helps.`}</span>
          </Link>
        </li>
        <li>
          <Link href="/play">
            <strong>Mock game</strong>
            <span>Eight opponents and six levels of difficulty.</span>
          </Link>
        </li>
      </ul>
      <section>
        <h2>Your skill rating</h2>
        {rating === null && p.rated.length >= MIN_HANDS
          ? <p>You’ve folded nearly every hand lately, so there isn’t much to rate. Your rating will show here once you’ve played a few more.</p>
          : rating === null ? <p>Play {MIN_HANDS - p.rated.length} more rated {MIN_HANDS - p.rated.length === 1 ? "hand" : "hands"} to get a rating. It measures your decisions, not your winnings.</p>
          : <RatingChart hands={p.rated} rating={rating} />}
        {rating !== null && <p className="closest">Level {levelFor(rating).id}, {levelFor(rating).name.toLowerCase()}, is the closest match for you right now.</p>}
      </section>
      <ProgressFile message={message} setMessage={setMessage} />
    </div>
  );
}

/** The course as a deck of thirty. Each day you finish is turned face up. */
function Deck({ done, next }: { done: (slug: string) => boolean; next?: string }) {
  return (
    <nav className="deck" aria-label="All thirty days">
      {PARTS.map((week, i) => (
        <div key={week.title}>
          <p className="margin">Week {i + 1} <WeekSuit week={i} /></p>
          <div className="deck-week"><strong>{week.title}</strong><span>{week.goal}</span></div>
          <ol>
            {week.chapters.map((c) => (
              <li key={c.slug} className={c.slug === next ? "next" : undefined}>
                <Link href={`/guide/${c.slug}`} title={c.title} aria-label={`Day ${dayOf(c.slug)}: ${c.title}${done(c.slug) ? ", done" : ""}`}>
                  <DayCard day={dayOf(c.slug)} width={54} faceDown={!done(c.slug) && c.slug !== next} />
                </Link>
              </li>
            ))}
          </ol>
        </div>
      ))}
    </nav>
  );
}

/** One hand laid out, which also explains the name on the cover. */
function Streets() {
  return (
    <figure className="streets">
      <div><CardRow cards={parseCards("8c7c")} size="lg" /><small>Your cards</small></div>
      <div><CardRow cards={parseCards("9h6cKs")} size="lg" /><small>Flop</small></div>
      <div><CardRow cards={parseCards("2d")} size="lg" /><small>Turn</small></div>
      <div><CardRow cards={parseCards("Td")} size="lg" /><small>River</small></div>
      <figcaption>The last card, the river, is also called fifth street. This one gives you a straight: 6, 7, 8, 9, 10.</figcaption>
    </figure>
  );
}

function ProgressFile({ message, setMessage }: { message: string; setMessage: (m: string) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const save = () => {
    updateProgress((p) => {
      const url = URL.createObjectURL(new Blob([JSON.stringify(p)], { type: "application/json" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = `fifth-street-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      return p;
    });
    setMessage("Progress saved to a file.");
  };
  const restore = async (file: File) => {
    try {
      const next = parseProgress(await file.text());
      if (!confirm("Replace the progress in this browser with the file?")) return;
      updateProgress(() => ({ ...emptyProgress(), ...next, welcomed: true }));
      setMessage("Progress restored.");
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "That file couldn’t be read.");
    }
  };
  return (
    <footer className="progress-file">
      <span>Progress is kept in this browser. Clearing its data erases it.</span>
      <button type="button" className="link" onClick={save}>Save to a file</button>
      <button type="button" className="link" onClick={() => input.current?.click()}>Restore from a file</button>
      <input ref={input} type="file" accept="application/json,.json" hidden onChange={(e) => {
        const f = e.target.files?.[0];
        e.target.value = "";
        if (f) void restore(f);
      }} />
      <span role="status">{message}</span>
    </footer>
  );
}
