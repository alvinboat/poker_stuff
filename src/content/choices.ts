import { seededRng, shuffle } from "@/engine/rng";

/**
 * Orders the choices of a question. Authors tend to write the right answer first, so
 * they're mixed, the same way every time. Amounts and table actions keep their natural order.
 */
export function arrange(choices: string[], ask: string): string[] {
  const sorted = [...choices];
  if (!choices.some((c) => /^([$+−~\d]|About|Fold|Call|Check$|Bet|Raise|Split|You$)/.test(c)) || choices.every((c) => /^(Fold|Call|Check|Bet|Raise|All in)\b.{12,}/.test(c))) {
    return shuffle(seededRng([...ask].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)), sorted);
  }
  if (choices.every((c) => /^[$+−]?\$?\d/.test(c))) {
    const value = (c: string) => Number(c.replace("−", "-").replace(/[^\d.-]/g, ""));
    return sorted.sort((a, b) => value(a) - value(b));
  }
  if (choices.every((c) => /^(Fold|Call|Check|Bet|Raise|All in)/.test(c))) {
    const rank = (c: string) => ["Fold", "Check", "Call", "Bet", "Raise", "All in"].findIndex((w) => c.startsWith(w));
    return sorted.sort((a, b) => rank(a) - rank(b));
  }
  return sorted;
}
