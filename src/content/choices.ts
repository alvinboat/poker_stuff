import { randomInt, seededRng, shuffle, type Rng } from "@/engine/rng";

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

/**
 * Four number choices, low to high. How many of the wrong ones are lower than the right one
 * is drawn at random, so its place in the row gives nothing away.
 */
export function numberChoices(rng: Rng, right: number, wrong: readonly number[], show: (n: number) => string) {
  const seen = new Set([show(right)]);
  const others = shuffle(rng, wrong.filter((n) => n > 0)).filter((n) => !seen.has(show(n)) && seen.add(show(n)));
  const lower = others.filter((n) => n < right), higher = others.filter((n) => n > right);
  const least = Math.max(0, 3 - higher.length), most = Math.min(3, lower.length);
  const below = least < most ? least + randomInt(rng, most - least + 1) : most;
  const values = [...lower.slice(0, below), right, ...higher.slice(0, 3 - below)].sort((a, b) => a - b);
  return { choices: values.map(show), answer: values.indexOf(right) };
}
