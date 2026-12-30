"use client";
import Link from "next/link";
import { useState } from "react";
import type { Term } from "@/content/lessons";
import { chapterTitle } from "@/content/titles";

/** Another name for the term, not just another form of the same word. */
const another = (term: string) => {
  const root = term.toLowerCase().replace(/^the /, "").slice(0, 4);
  return (word: string) => !word.toLowerCase().replace(/^the /, "").startsWith(root);
};

export function GlossaryView({ terms, topics }: { terms: Term[]; topics: string[] }) {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState<string | null>(null);
  const q = query.trim().toLowerCase();
  const pool = topic ? terms.filter((t) => t.topic === topic) : terms;
  const named = (t: Term) => [t.term, ...t.also].some((w) => w.toLowerCase().includes(q));
  const found = !q ? pool : [...pool.filter(named), ...pool.filter((t) => !named(t) && t.def.toLowerCase().includes(q))];
  return (
    <div className="page glossary">
      <h1>Glossary</h1>
      <p className="lead">{terms.length} words and phrases you'll read here or hear at the table.</p>
      <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search" aria-label="Search the glossary" />
      <div className="topics" role="group" aria-label="Topic">
        {[null, ...topics].map((t) => (
          <button key={t ?? "all"} className="plain" aria-pressed={topic === t} onClick={() => setTopic(t)}>{t ?? "All"}</button>
        ))}
      </div>
      {found.length === 0 && <p>No term matches “{query}”{topic ? ` in ${topic}` : ""}.</p>}
      <dl>
        {found.map((t) => (
          <div key={t.id} id={t.id}>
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
