"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { RatingChart } from "@/components/RatingChart";
import { CHAPTERS } from "@/content/titles";
import { dueDrills, openDrills } from "@/drills/mix";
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
    return (
      <div className="page welcome">
        <h1>Learn poker well enough to beat a casino table.</h1>
        <p className="lead">
          Fifth Street teaches one game, No-Limit Texas Hold'em, from the very first deal. A few months at 30 to 60 minutes a day
          should have you making better decisions than most people at a $1/$2 table.
        </p>
        <ol className="how">
          <li><h2>Read the guide</h2><p>Sixteen short chapters. Each one explains an idea, then has you use it.</p></li>
          <li><h2>Do the drills</h2><p>Quick questions that make the math and the starting hands automatic.</p></li>
          <li><h2>Play mock games</h2><p>Sit with eight computer players, from beginners to tough regulars. Afterwards, see which of your decisions were good.</p></li>
        </ol>
        <p>Everything is open from the start. If you're new, go in order.</p>
        <div className="row">
          <Link className="button primary" href="/guide/how-a-hand-works" onClick={() => updateProgress((x) => ({ ...x, welcomed: true }))}>Start the first lesson</Link>
          <button type="button" onClick={() => updateProgress((x) => ({ ...x, welcomed: true }))}>Go to the home page</button>
        </div>
        <ProgressFile message={message} setMessage={setMessage} />
      </div>
    );
  }

  const next = CHAPTERS.find((c) => !p.lessons[c.slug]?.done);
  const finished = CHAPTERS.filter((c) => p.lessons[c.slug]?.done).length;
  const due = dueDrills(p, now).length;
  const rating = ratingOf(p.rated);
  const ready = readiness(p.rated);

  return (
    <div className="page home">
      <section className="next-lesson">
        <p className="muted">{finished === 0 ? "Your first lesson" : next ? "Your next lesson" : "Guide finished"}</p>
        <h1>{next ? next.title : "You've read all sixteen chapters."}</h1>
        <div className="row">
          {next ? <Link className="button primary" href={`/guide/${next.slug}`}>Open the lesson</Link> : <Link className="button primary" href="/play">Play a mock game</Link>}
          <span className="muted">{finished} of {CHAPTERS.length} chapters done</span>
        </div>
      </section>
      <div className="two">
        <section>
          <h2>Today's drills</h2>
          {openDrills(p).length === 0
            ? <p>Your daily mix starts once you finish a chapter. You can open any drill now.</p>
            : <p>{due > 0 ? `${due} ${due === 1 ? "skill is" : "skills are"} due for practice.` : "Nothing is due. A short set still helps."}</p>}
          <Link className="button" href={openDrills(p).length ? "/drills/daily" : "/drills"}>{openDrills(p).length ? "Start the daily mix" : "See the drills"}</Link>
        </section>
        <section>
          <h2>Mock game</h2>
          <p>{p.games.length ? `You've played ${p.games.length === 1 ? "one game" : `${p.games.length} games`} lately. Reviews are on the same page.` : "Eight opponents, five levels of difficulty."}</p>
          <Link className="button" href="/play">Choose a table</Link>
        </section>
      </div>
      <section>
        <h2>Your skill rating</h2>
        {rating === null
          ? <p>Play {MIN_HANDS - p.rated.length} more rated {MIN_HANDS - p.rated.length === 1 ? "hand" : "hands"} to get a rating. It measures your decisions, not your winnings.</p>
          : <RatingChart hands={p.rated} rating={rating} />}
        <p className="ready">
          {ready.ready
            ? <><strong>Ready for the casino.</strong> Your rating is {ready.rating?.toLocaleString("en-US")} over your last {READY_HANDS} rated hands at level 3 or higher.</>
            : <>Ready for the casino means a rating above 1,200 across {READY_HANDS} rated hands at level 3 or higher. You have {ready.hands} so far{ready.rating !== null ? `, rated ${ready.rating.toLocaleString("en-US")}` : ""}.</>}
        </p>
      </section>
      <ProgressFile message={message} setMessage={setMessage} />
    </div>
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
      setMessage(e instanceof Error ? e.message : "That file couldn't be read.");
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
