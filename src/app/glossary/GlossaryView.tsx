"use client";
import Link from "next/link";
import { useState } from "react";
import type { Term } from "@/content/lessons";
import { chapterTitle } from "@/content/titles";

/** The letter it's filed under. Numbers, such as 3-bet, come first. */
const initial = (t: Term) => (/\d/.test(t.term[0]) ? "#" : t.term[0].toUpperCase());

/** Another name for the term, not just another form of the same word. */
const another = (term: string) => {
  const root = term.toLowerCase().replace(/^the /, "").slice(0, 4);
  return (word: string) => !word.toLowerCase().replace(/^the /, "").startsWith(root);
};

/** How many letters have to change to turn one word into the other. */
function distance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}

/** The term someone probably meant when nothing matches. */
function closest(terms: Term[], q: string): string | null {
  const words = terms.flatMap((t) => [t.term, ...t.also]);
  const best = words.map((w) => ({ w, d: distance(q, w.toLowerCase()) })).reduce((x, y) => (y.d < x.d ? y : x));
  return best.d <= Math.max(1, Math.floor(q.length / 3)) ? best.w : null;
}

export function GlossaryView({ terms, topics }: { terms: Term[]; topics: string[] }) {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState<string | null>(null);
  const q = query.trim().toLowerCase();
  const pool = topic ? terms.filter((t) => t.topic === topic) : terms;
  const named = (t: Term) => [t.term, ...t.also].some((w) => w.toLowerCase().includes(q));
  const found = !q ? pool : [...pool.filter(named), ...pool.filter((t) => !named(t) && t.def.toLowerCase().includes(q))];
  const guess = found.length === 0 && q ? closest(terms, q) : null;
  return (
    <div className="page glossary">
      <h1>Glossary</h1>
      <p className="lead">{terms.length} words and phrases you’ll read here or hear at the table.</p>
      <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search" aria-label="Search the glossary" />
      <div className="topics" role="group" aria-label="Topic">
        {[null, ...topics].map((t) => (
          <button key={t ?? "all"} aria-pressed={topic === t} onClick={() => setTopic(t)}>{t ?? "All"}</button>
        ))}
      </div>
      {found.length === 0 && <p>No term matches “{query}”{topic ? ` in ${topic}` : ""}.{guess && <> Did you mean <button type="button" className="link" onClick={() => { setTopic(null); setQuery(guess); }}>{guess}</button>?</>}</p>}
      <dl>
        {found.map((t, i) => (
          <div key={t.id} id={t.id}>
            {!q && initial(t) !== (i ? initial(found[i - 1]) : "") && <span className="margin letter" aria-hidden="true">{initial(t)}</span>}
            <dt>{t.term}{t.also.some(another(t.term)) && <small>also {t.also.filter(another(t.term)).slice(0, 2).join(", ")}</small>}</dt>
            <dd>
              <p>{t.def}</p>
              <p className="say">“{t.say}”</p>
              <Link href={`/guide/${t.chapter}`}>{chapterTitle(t.chapter)}</Link>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
