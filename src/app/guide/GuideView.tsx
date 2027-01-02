"use client";
import Link from "next/link";
import { WeekSuit } from "@/components/Card";
import { CHAPTERS, dayOf, PARTS } from "@/content/titles";
import { useProgress } from "@/storage/useProgress";

export function GuideView() {
  const p = useProgress();
  const next = p && CHAPTERS.find((c) => !p.lessons[c.slug]?.done);
  return (
    <div className="page guide">
      <h1>Guide</h1>
      <p className="lead">Thirty days, each with a lesson, a practice table and a quick check. Go in order if you’re new. Nothing is locked.</p>
      <p className="row"><Link href="/guide/notes">The key points of every day</Link><Link href="/guide/charts">Starting-hand charts</Link><Link href="/guide/hands">Hand by hand</Link><Link href="/guide/odds">Odds and prices</Link></p>
      {PARTS.map((week, i) => (
        <section key={week.title}>
          <p className="margin">Week {i + 1} <WeekSuit week={i} /></p>
          <h2>{week.title}</h2>
          <p className="goal">{week.goal}</p>
          <ol className="list chapters">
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
                    <span className="day-number">{dayOf(c.slug)}<WeekSuit week={i} /></span>
                    <span className="list-title"><strong>{c.title}</strong><small>{c.about}</small></span>
                    <span className="list-end">{state || `${c.minutes} min`}</span>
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
