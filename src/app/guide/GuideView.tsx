"use client";
import Link from "next/link";
import { CHAPTERS, PARTS } from "@/content/titles";
import { useProgress } from "@/storage/useProgress";

export function GuideView() {
  const p = useProgress();
  const next = p && CHAPTERS.find((c) => !p.lessons[c.slug]?.done);
  let n = 0;
  return (
    <div className="page guide">
      <h1>Guide</h1>
      <p className="lead">Sixteen chapters, best read in order. All of them are open.</p>
      {PARTS.map((part, i) => (
        <section key={part.title}>
          <h2><span className="part-number">Part {i + 1}</span> {part.title}</h2>
          <p className="muted">By the end you can: {part.goal[0].toLowerCase() + part.goal.slice(1)}</p>
          <ol className="chapters" start={n + 1}>
            {part.chapters.map((c) => {
              n++;
              const done = p?.lessons[c.slug];
              return (
                <li key={c.slug} className={next?.slug === c.slug ? "next" : ""}>
                  <Link href={`/guide/${c.slug}`}>
                    <span className="chapter-number">{n}</span>
                    <span className="chapter-title">{c.title}</span>
                    <span className="chapter-state">
                      {done?.done ? `Done${done.check !== null ? `, ${Math.round(done.check * 100)}% on the check` : ""}` : next?.slug === c.slug ? "Up next" : ""}
                    </span>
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
