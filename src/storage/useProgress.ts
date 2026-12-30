"use client";
import { useSyncExternalStore } from "react";
import { browserStore, emptyProgress, type Progress } from "./progress";

const EMPTY = emptyProgress();
let current: Progress | null = null;
/** Something the learner should know about their saved progress. */
export type StorageProblem = "unreadable" | "unsaved" | "trimmed";
let problem: StorageProblem | null = null;
const listeners = new Set<() => void>();
const tell = () => listeners.forEach((fn) => fn());

function load(): Progress {
  const { progress, unreadable } = browserStore.load();
  if (unreadable) problem = "unreadable";
  return progress;
}
const snapshot = () => (current ??= load());

// Another tab saved something: pick it up, even if nothing here is showing progress yet.
if (typeof window !== "undefined") {
  window.addEventListener("storage", () => {
    if (problem === "unsaved") return;
    current = null;
    tell();
  });
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}

export function updateProgress(change: (p: Progress) => Progress): void {
  // Once saving has failed, the copy in memory is the only complete one.
  const next = change(problem === "unsaved" ? snapshot() : load());
  try {
    const saved = browserStore.save(next);
    if (problem === "unsaved" || problem === "unreadable") problem = null;
    if (saved.games.length < Math.min(next.games.length, browserStore.maxGames)) problem = "trimmed";
    current = saved;
  } catch (e) {
    console.error("Couldn't save progress", e);
    problem = "unsaved";
    current = next;
  }
  // A new object each time, so every screen sees the change.
  current = { ...current };
  tell();
}

/** Saved progress, or null while the page is still loading. */
export function useProgress(): Progress | null {
  const p = useSyncExternalStore(subscribe, snapshot, () => EMPTY);
  return p === EMPTY ? null : p;
}

export const useStorageProblem = () => useSyncExternalStore(subscribe, () => { snapshot(); return problem; }, () => null);
export function dismissStorageProblem() {
  // Keep working from memory after a failed save, but stop repeating the message only for the others.
  if (problem !== "unsaved") problem = null;
  tell();
}
