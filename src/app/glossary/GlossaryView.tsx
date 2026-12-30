"use client";
import Link from "next/link";
import { useState } from "react";
import type { Term } from "@/content/lessons";
import { chapterTitle } from "@/content/titles";

export function GlossaryView({ terms }: { terms: Term[] }) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const named = (t: Term) => [t.term, ...t.also].some((w) => w.toLowerCase().includes(q));
  const found = !q ? terms : [...terms.filter(named), ...terms.filter((t) => !named(t) && t.def.toLowerCase().includes(q))];
  return (
    <div className="page glossary">
      <h1>Glossary</h1>
      <p className="lead">Words you'll hear at the table.</p>
      <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search" aria-label="Search the glossary" />
      {found.length === 0 && <p>No term matches “{query}”.</p>}
      <dl>
        {found.map((t) => (
          <div key={t.id} id={t.id}>
            <dt>{t.term}</dt>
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
