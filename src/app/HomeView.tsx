"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { CardRow } from "@/components/Card";
import { RatingChart } from "@/components/RatingChart";
import { CHAPTERS, dayOf, PARTS } from "@/content/titles";
import { dueDrills, MIX_SIZE, openDrills } from "@/drills/mix";
import { parseCards } from "@/engine/cards";
import { MIN_HANDS, READY_HANDS, ratingOf, readiness } from "@/grading/rating";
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
        <h1>Texas Hold’em, from the first deal to a casino table</h1>
        <p className="lead">
          A 30-day course for complete beginners. Each day is one lesson, a practice table that deals you hands about it, and a short check.
          Plan on 40 to 60 minutes a day.
        </p>
        <Streets />
        <div className="row">
          <Link className="button primary" href="/guide/how-a-hand-works" onClick={welcome}>Start day 1</Link>
          <button type="button" className="link" onClick={welcome}>Look around first</button>
        </div>
        <ol className="list contents">
          {PARTS.map((week, i) => (
            <li key={week.title}><p className="margin">Week {i + 1}</p><strong>{week.title}</strong><span>{week.goal}</span></li>
          ))}
        </ol>
        <ProgressFile message={message} setMessage={setMessage} />
      </div>
    );
  }

  const next = CHAPTERS.find((c) => !p.lessons[c.slug]?.done);
  const finished = CHAPTERS.filter((c) => p.lessons[c.slug]?.done).length;
  const mix = openDrills(p).length > 0;
  const due = dueDrills(p, now).length;
  const rating = ratingOf(p.rated);
  const ready = readiness(p.rated);

  return (
    <div className="page home">
      {next ? (
        <>
          <p className="margin">Day {dayOf(next.slug)} of {CHAPTERS.length}<br />About {next.minutes} minutes</p>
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
            {finished > 0 && <span className="muted">{finished} of {CHAPTERS.length} days done</span>}
          </div>
        </>
      ) : (
        <>
          <p className="margin">Course finished</p>
          <h1>All thirty days done</h1>
          <p className="lead">Keep your game sharp with full tables and the daily mix.</p>
          <Link className="button primary" href="/play">Play a mock game</Link>
        </>
      )}
      <ul className="list rows">
        <li>
          <Link href={mix ? "/drills/daily" : "/drills"}>
            <strong>{mix ? "Daily mix" : "Drills"}</strong>
            <span>{!mix ? "Ten quick questions on one skill. After day 2, a daily mix starts here." : due > 0 ? `${MIX_SIZE} questions. ${due === 1 ? "One skill is" : `${due} skills are`} due for practice.` : `${MIX_SIZE} questions. Nothing is due, but a short set still helps.`}</span>
          </Link>
        </li>
        <li>
          <Link href="/play">
            <strong>Mock game</strong>
            <span>Eight opponents and five levels of difficulty.</span>
          </Link>
        </li>
      </ul>
      <section>
        <h2>Your skill rating</h2>
        {rating === null
          ? <p>Play {MIN_HANDS - p.rated.length} more rated {MIN_HANDS - p.rated.length === 1 ? "hand" : "hands"} to get a rating. It measures your decisions, not your winnings.</p>
          : <RatingChart hands={p.rated} rating={rating} />}
        {rating !== null && <p className="ready">
          {ready.ready
            ? <><strong>Ready for the casino.</strong> Your rating is {ready.rating?.toLocaleString("en-US")} over your last {READY_HANDS} rated hands at level 3 or higher.</>
            : <>Ready for the casino means a rating above 1,200 across {READY_HANDS} rated hands at level 3 or higher. You have {ready.hands} so far{ready.rating !== null ? `, rated ${ready.rating.toLocaleString("en-US")}` : ""}.</>}
        </p>}
      </section>
      <ProgressFile message={message} setMessage={setMessage} />
    </div>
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
