"use client";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { annotateHtml, makeMatcher, type Matcher } from "@/content/annotate";
import { curly } from "@/content/curly";
import type { Term } from "@/content/lessons";

type TipTerm = Pick<Term, "id" | "term" | "also" | "quiet" | "def">;
const MatcherContext = createContext<Matcher | null>(null);

/** Shows a definition when a marked term is hovered or focused, anywhere in the app. */
export function TermProvider({ terms, children }: { terms: TipTerm[]; children: ReactNode }) {
  const matcher = useMemo(() => makeMatcher(terms, "feedback"), [terms]);
  const [tip, setTip] = useState<{ term: TipTerm; x: number; y: number; below: boolean } | null>(null);

  useEffect(() => {
    const show = (e: Event) => {
      const el = (e.target as Element | null)?.closest?.<HTMLElement>("[data-term]");
      const term = el && terms.find((t) => t.id === el.dataset.term);
      if (!el || !term) return setTip(null);
      const r = el.getBoundingClientRect();
      const below = r.top < 140;
      setTip({ term, x: Math.max(170, Math.min(innerWidth - 170, r.left + r.width / 2)), y: below ? r.bottom + 8 : r.top - 8, below });
    };
    const hide = () => setTip(null);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && hide();
    document.addEventListener("mouseover", show);
    document.addEventListener("focusin", show);
    document.addEventListener("scroll", hide, true);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mouseover", show);
      document.removeEventListener("focusin", show);
      document.removeEventListener("scroll", hide, true);
      document.removeEventListener("keydown", onKey);
    };
  }, [terms]);

  return (
    <MatcherContext.Provider value={matcher}>
      {children}
      {tip && (
        <div role="tooltip" className={`tip${tip.below ? " below" : ""}`} style={{ left: tip.x, top: tip.y }}>
          <strong>{tip.term.term}</strong> {tip.term.def}
        </div>
      )}
    </MatcherContext.Provider>
  );
}

const escape = (t: string) => t.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

/** Plain text with glossary terms marked. */
export function Annotated({ text }: { text: string }) {
  const m = useContext(MatcherContext);
  const html = useMemo(() => {
    const plain = escape(curly(text));
    return m ? annotateHtml(plain, m) : plain;
  }, [m, text]);
  return <span dangerouslySetInnerHTML={{ __html: html }} />;
}
