"use client";
import { useSyncExternalStore } from "react";
import { browserStore, emptyProgress, type Progress } from "./progress";

const EMPTY = emptyProgress();
let current: Progress | null = null;
const listeners = new Set<() => void>();

const snapshot = () => (current ??= browserStore.load());

function subscribe(fn: () => void) {
  listeners.add(fn);
  // Another tab saved something: pick it up.
  const onStorage = () => {
    current = null;
    fn();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(fn);
    window.removeEventListener("storage", onStorage);
  };
}

export function updateProgress(change: (p: Progress) => Progress): void {
  current = browserStore.save(change(browserStore.load()));
  listeners.forEach((fn) => fn());
}

/** Saved progress, or null while the page is still loading. */
export function useProgress(): Progress | null {
  const p = useSyncExternalStore(subscribe, snapshot, () => EMPTY);
  return p === EMPTY ? null : p;
}
