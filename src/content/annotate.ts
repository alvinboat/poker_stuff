import type { Term } from "./lessons";

/** Everyday words that are also poker terms. Marking every "call" or "set" would be noise. */
const EVERYDAY = new Set([
  "action", "board", "call", "check", "fold", "cap", "open", "set", "tell", "tells", "turn", "loose", "tight", "passive", "floor",
  "dealer", "position", "pot", "stack", "stacks", "river", "flop", "bluff", "bluffs", "bluffing", "bluffed", "straight", "flush",
  "blank", "flip", "combinations", "draw", "draws", "drawing", "before the flop", "aggressive", "blinds", "button", "suited", "protection",
]);

export interface Matcher {
  pattern: RegExp;
  ids: Map<string, string>;
}

export function makeMatcher(terms: readonly Pick<Term, "id" | "term" | "also">[]): Matcher {
  const ids = new Map<string, string>();
  for (const t of terms) for (const w of [t.term, ...t.also]) if (!EVERYDAY.has(w.toLowerCase())) ids.set(w.toLowerCase(), t.id);
  const words = [...ids.keys()].sort((a, b) => b.length - a.length).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  return { pattern: new RegExp(`(?<![\\w-])(?:${words.join("|")})(?![\\w-])`, "gi"), ids };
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
    return part.replace(m.pattern, (word) => {
      const id = m.ids.get(word.toLowerCase())!;
      if (seen.has(id)) return word;
      seen.add(id);
      return `<span class="term" tabindex="0" data-term="${id}">${word}</span>`;
    });
  }).join("");
}
