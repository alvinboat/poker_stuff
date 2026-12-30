import type { RatedHand } from "@/grading/rating";
import type { SavedHand } from "@/game/protocol";
import type { LevelId } from "@/opponents/levels";

export interface LessonProgress {
  done: boolean;
  /** Best quick-check score, 0 to 1. */
  check: number | null;
}

/** Spaced practice for one drill. */
export interface SkillProgress {
  seen: number;
  right: number;
  /** Steps along the review schedule: 0 means "again tomorrow". */
  stage: number;
  /** When to practice again (ms since 1970). */
  due: number;
  /** Recent misses, in drills and in games. Fades with right answers. */
  misses: number;
}

export interface SavedGame {
  id: string;
  at: number;
  level: LevelId;
  net: number;
  hands: SavedHand[];
}

export interface Progress {
  version: 1;
  lessons: Record<string, LessonProgress>;
  skills: Record<string, SkillProgress>;
  /** One entry per rated hand, oldest first. */
  rated: (RatedHand & { at: number })[];
  games: SavedGame[];
  welcomed: boolean;
}

export const emptyProgress = (): Progress => ({ version: 1, lessons: {}, skills: {}, rated: [], games: [], welcomed: false });

/** Where progress lives. Swap this for a server-backed version to add accounts. */
export interface ProgressStore {
  load(): Progress;
  /** Returns what was actually saved, which may drop old games if space runs out. */
  save(p: Progress): Progress;
}

const KEY = "fifth-street";
const MAX_GAMES = 30;
const MAX_RATED = 5000;

const isObject = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null && !Array.isArray(x);
const isNumber = (x: unknown): x is number => typeof x === "number" && Number.isFinite(x);

/** Checks that data really is saved progress before trusting it. */
export function parseProgress(text: string): Progress {
  const fail = () => new Error("This file isn't Fifth Street progress.");
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw fail();
  }
  if (!isObject(raw) || raw.version !== 1) throw fail();
  const { lessons, skills, rated, games } = raw;
  if (!isObject(lessons) || !isObject(skills) || !Array.isArray(rated) || !Array.isArray(games)) throw fail();
  const ok =
    Object.values(lessons).every((l) => isObject(l) && typeof l.done === "boolean" && (l.check === null || isNumber(l.check))) &&
    Object.values(skills).every((s) => isObject(s) && [s.seen, s.right, s.stage, s.due, s.misses].every(isNumber)) &&
    rated.every((r) => isObject(r) && isNumber(r.loss) && isNumber(r.at) && [1, 2, 3, 4, 5].includes(r.level as number)) &&
    games.every((g) => isObject(g) && typeof g.id === "string" && isNumber(g.at) && isNumber(g.net) && [1, 2, 3, 4, 5].includes(g.level as number) &&
      Array.isArray(g.hands) && g.hands.every((h) => isObject(h) && Array.isArray(h.names) && isObject(h.record) && isObject(h.record.setup) && Array.isArray(h.record.actions)));
  if (!ok) throw fail();
  return { version: 1, lessons, skills, rated, games, welcomed: raw.welcomed === true } as unknown as Progress;
}

export const browserStore: ProgressStore = {
  load() {
    try {
      const text = localStorage.getItem(KEY);
      return text ? parseProgress(text) : emptyProgress();
    } catch (e) {
      // Keep unreadable data aside rather than overwriting it.
      const text = localStorage.getItem(KEY);
      if (text) localStorage.setItem(`${KEY}-unreadable`, text);
      console.error("Couldn't read saved progress", e);
      return emptyProgress();
    }
  },
  save(p) {
    let next = { ...p, games: p.games.slice(-MAX_GAMES), rated: p.rated.slice(-MAX_RATED) };
    for (;;) {
      try {
        localStorage.setItem(KEY, JSON.stringify(next));
        return next;
      } catch (e) {
        if (!next.games.length) throw e;
        next = { ...next, games: next.games.slice(1) };
      }
    }
  },
};
