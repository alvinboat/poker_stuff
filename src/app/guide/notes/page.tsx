import type { Metadata } from "next";
import Link from "next/link";
import { readLesson } from "@/content/lessons";
import { dayOf, PARTS } from "@/content/titles";

export const metadata: Metadata = { title: "What to remember" };

export default function Page() {
  return (
    <div className="page notes">
      <p className="margin"><Link href="/guide">Guide</Link></p>
      <h1>What to remember</h1>
      <p className="lead">The key points of every day, for a quick review or to print.</p>
      {PARTS.map((week, i) => (
        <section key={week.title}>
          <h2><span className="muted">Week {i + 1}.</span> {week.title}</h2>
          {week.chapters.map((c) => {
            const { remember } = readLesson(c.slug);
            return remember.length > 0 && (
              <div key={c.slug} className="note-day">
                <p className="margin">Day {dayOf(c.slug)}</p>
                <h3><Link href={`/guide/${c.slug}`}>{c.title}</Link></h3>
                <ul>{remember.map((x) => <li key={x} dangerouslySetInnerHTML={{ __html: x }} />)}</ul>
              </div>
            );
          })}
        </section>
      ))}
    </div>
  );
}
