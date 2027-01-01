import { seededRng, shuffle } from "@/engine/rng";

const PLAYS = ["Fold", "Check", "Limp", "Call", "Bet", "Raise", "All in"];
const value = (c: string) => (c === "Nothing" ? 0 : Number(c.replace("−", "-").match(/-?\$?\d[\d,.]*/)?.[0].replace(/[$,]/g, "")));

/**
 * Orders the choices of a question. Authors tend to write the right answer first, so they're
 * mixed, the same way every time. Amounts go from low to high and plays from fold to raise, as at a table.
 */
export function arrange(choices: string[], ask: string): string[] {
  const sorted = [...choices];
  if (choices.every((c) => c === "Nothing" || /^(About |To |~)?[+−]?\$?\d/.test(c) && !/[♠♥♦♣]/.test(c))) return sorted.sort((a, b) => value(a) - value(b));
  const play = (c: string) => PLAYS.findIndex((w) => c.startsWith(w));
  if (choices.every((c) => play(c) >= 0 && c.length < 20)) return sorted.sort((a, b) => play(a) - play(b));
  return shuffle(seededRng([...ask].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)), sorted);
}
