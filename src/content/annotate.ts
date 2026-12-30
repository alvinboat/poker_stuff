import type { Term } from "./lessons";

/** Poker terms that are also everyday words. Lessons mark these by hand with [[word]] where they're explained. */
const EVERYDAY = [
  "action", "call", "check", "fold", "cap", "open", "set", "tell", "tells", "turn", "floor", "blank", "flip", "combinations", "before the flop",
];
/** Also left alone in short feedback, where marking them every time would be noise. */
const BASICS = ["pot", "board", "chips", "stack", "stacks", "draw", "draws", "drawing", "position"];

export interface Matcher {
  pattern: RegExp;
  ids: Map<string, string>;
}

export function makeMatcher(terms: readonly Pick<Term, "id" | "term" | "also" | "quiet">[], use: "lesson" | "feedback" = "lesson"): Matcher {
  const ids = new Map<string, string>();
  for (const t of terms) for (const w of [t.term, ...t.also]) ids.set(w.toLowerCase(), t.id);
  const quiet = new Set(use === "lesson" ? EVERYDAY : [...EVERYDAY, ...BASICS]);
  for (const t of terms) if (t.quiet) for (const w of [t.term, ...t.also]) quiet.add(w.toLowerCase());
  const words = [...ids.keys()].filter((w) => !quiet.has(w)).sort((a, b) => b.length - a.length).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  return { pattern: new RegExp(`${use === "lesson" ? "\\[\\[([^\\]]+)\\]\\]|" : "()"}(?<![\\w-])(?:${words.join("|")})(?![\\w-])`, "gi"), ids };
}

/** Wraps the first use of each term in text-only parts of some HTML. `seen` carries over between calls. */
export function annotateHtml(html: string, m: Matcher, seen = new Set<string>()): string {
  let skip = 0;
  return html.split(/(<[^>]+>)/).map((part) => {
    if (part.startsWith("<")) {
      // Headings and links keep their plain look.
      if (/^<(h\d|a)\b/.test(part)) skip++;
      else if (/^<\/(h\d|a)>/.test(part)) skip--;
      return part;
    }
    if (skip) return part;
    return part.replace(m.pattern, (match: string, marked?: string) => {
      const word = marked || match;
      const id = m.ids.get(word.toLowerCase());
      if (!id) throw new Error(`"${word}" isn't in the glossary`);
      if (seen.has(id)) return word;
      seen.add(id);
      return `<span class="term" tabindex="0" data-term="${id}">${word}</span>`;
    });
  }).join("");
}
