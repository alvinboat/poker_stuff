"use client";
import Link from "next/link";
import { CHAPTERS, dayOf, PARTS } from "@/content/titles";
import { useProgress } from "@/storage/useProgress";

export function GuideView() {
  const p = useProgress();
  const next = p && CHAPTERS.find((c) => !p.lessons[c.slug]?.done);
  return (
    <div className="page guide">
      <h1>Guide</h1>
      <p className="lead">A 30-day course. Each day has a lesson, a practice table and a quick check, and takes 40 to 60 minutes. Go in order if you're new. Nothing is locked.</p>
      <p><Link href="/guide/notes">Everything worth remembering, on one page</Link></p>
      {PARTS.map((week, i) => (
        <section key={week.title}>
          <h2><span className="part-number">Week {i + 1}</span> {week.title}</h2>
          <p className="muted">By the end you can: {week.goal[0].toLowerCase() + week.goal.slice(1)}</p>
          <ol className="chapters">
            {week.chapters.map((c) => {
              const lesson = p?.lessons[c.slug];
              const practice = p?.practice[c.slug];
              const state = [
                practice?.partial ? "Game under way" : practice?.best != null ? "Practiced" : "",
                lesson?.done ? (lesson.check !== null ? `Check ${Math.round(lesson.check * 100)}%` : "Done") : next?.slug === c.slug ? "Up next" : "",
              ].filter(Boolean).map((x, k) => (k ? x.toLowerCase() : x)).join(", ");
              return (
                <li key={c.slug} className={next?.slug === c.slug ? "next" : ""}>
                  <Link href={`/guide/${c.slug}`}>
                    <span className="chapter-number">{dayOf(c.slug)}</span>
                    <span className="chapter-title">{c.title}<small>{c.about}</small></span>
                    <span className="chapter-state">{state || `${c.minutes} min`}</span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </div>
  );
}
