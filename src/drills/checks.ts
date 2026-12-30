import type { Question } from "./question";

let all: Promise<Question[]> | null = null;

/** Every quick-check question in the guide, fetched once. */
export function loadChecks(): Promise<Question[]> {
  all ??= fetch("/checks.json").then((r) => {
    if (!r.ok) throw new Error("The questions couldn’t be loaded.");
    return r.json() as Promise<Question[]>;
  });
  // Try again next time if it failed.
  all.catch(() => (all = null));
  return all;
}
