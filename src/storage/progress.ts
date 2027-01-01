import type { RatedHand } from "@/grading/rating";
import { replay } from "@/engine/table";
import type { SavedHand } from "@/game/protocol";
import { READS, type ReadId } from "@/game/seen";
import { LEVELS, type LevelId } from "@/opponents/levels";
import { STYLE_NAMES, type Style } from "@/opponents/profile";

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

/** Results at one practice table. */
export interface PracticeProgress {
  /** Best share of good decisions, 0 to 1. Null until one is finished. */
  best: number | null;
  rounds: number;
  /** The latest finished course game. */
  last?: number;
  /** A course game that isn't finished yet, so it can be continued another time. */
  partial?: { hands: number; good: number; total: number };
}

export interface SavedGame {
  id: string;
  at: number;
  level: LevelId;
  net: number;
  hands: SavedHand[];
  /** What kind of player each opponent was. Shown in the review, never during the game. */
  players?: Record<string, Style>;
  /** What the learner thought they were. */
  reads?: Record<string, ReadId>;
}

export interface Progress {
  version: 1;
  lessons: Record<string, LessonProgress>;
  skills: Record<string, SkillProgress>;
  /** One entry per rated hand, oldest first. */
  rated: (RatedHand & { at: number })[];
  games: SavedGame[];
  practice: Record<string, PracticeProgress>;
  /** Quick-check questions answered wrong, as "chapter:question". They return in the daily mix. */
  missed: string[];
  welcomed: boolean;
}

export const emptyProgress = (): Progress => ({ version: 1, lessons: {}, skills: {}, rated: [], games: [], practice: {}, missed: [], welcomed: false });

/** Where progress lives. Swap this for a server-backed version to add accounts. */
export interface ProgressStore {
  readonly maxGames: number;
  /** Never throws. `unreadable` means something was saved but couldn't be used. */
  load(): { progress: Progress; unreadable: boolean };
  /** Returns what was actually saved, which may drop old games if space runs out. Throws if nothing fits. */
  save(p: Progress): Progress;
}

const KEY = "fifth-street";
const MAX_GAMES = 30;
const MAX_RATED = 5000;

const isObject = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null && !Array.isArray(x);
const isLevel = (x: unknown) => LEVELS.some((l) => l.id === x);
const isNumber = (x: unknown): x is number => typeof x === "number" && Number.isFinite(x);

/** True when a saved hand can be played back from start to finish. */
function plays(h: Record<string, unknown>): boolean {
  try {
    const record = h.record as SavedHand["record"];
    const s = replay(record);
    return s.done && (h.names as unknown[]).length === record.setup.stacks.length && isNumber(h.net);
  } catch {
    return false;
  }
}

/** Checks that data really is saved progress before trusting it. */
export function parseProgress(text: string): Progress {
  const fail = () => new Error("This file isn’t Fifth Street progress.");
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
    rated.every((r) => isObject(r) && isNumber(r.loss) && isNumber(r.at) && isLevel(r.level)) &&
    games.every((g) => isObject(g) && typeof g.id === "string" && isNumber(g.at) && isNumber(g.net) && isLevel(g.level) &&
      Array.isArray(g.hands) && g.hands.every((h) => isObject(h) && Array.isArray(h.names) && h.names.every((n) => typeof n === "string") && isObject(h.record) && isObject(h.record.setup) && Array.isArray(h.record.actions)));
  if (!ok) throw fail();
  const missed = Array.isArray(raw.missed) ? raw.missed.filter((m) => typeof m === "string") : [];
  const practice = Object.fromEntries(Object.entries(isObject(raw.practice) ? raw.practice : {}).filter(([, x]) =>
    isObject(x) && (x.best === null || isNumber(x.best)) && isNumber(x.rounds) &&
    (x.partial === undefined || (isObject(x.partial) && [x.partial.hands, x.partial.good, x.partial.total].every(isNumber)))));
  // One damaged hand shouldn't cost the rest: leave out only what can't be played back.
  const labels = (x: unknown, allowed: readonly string[]) => (isObject(x) ? Object.fromEntries(Object.entries(x).filter(([, v]) => allowed.includes(v as string))) : undefined);
  const sound = games.map((g) => ({ ...g, hands: g.hands.filter(plays), players: labels(g.players, Object.keys(STYLE_NAMES)), reads: labels(g.reads, READS.map((r) => r.id)) })).filter((g) => g.hands.length);
  return { version: 1, lessons, skills, rated, games: sound, practice, missed, welcomed: raw.welcomed === true } as unknown as Progress;
}

export const browserStore: ProgressStore = {
  maxGames: MAX_GAMES,
  load() {
    let text: string | null = null;
    try {
      text = localStorage.getItem(KEY);
      return { progress: text ? parseProgress(text) : emptyProgress(), unreadable: false };
    } catch (e) {
      console.error("Couldn’t read saved progress", e);
      try {
        // Keep unreadable data aside rather than overwriting it.
        if (text) localStorage.setItem(`${KEY}-unreadable`, text);
      } catch {
        // No room for a second copy, or storage is blocked. Carry on.
      }
      return { progress: emptyProgress(), unreadable: true };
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
