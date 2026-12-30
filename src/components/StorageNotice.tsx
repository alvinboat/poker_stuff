"use client";
import { dismissStorageProblem, useStorageProblem, type StorageProblem } from "@/storage/useProgress";

const MESSAGES: Record<StorageProblem, string> = {
  unreadable: "Your saved progress couldn’t be read, so this browser is starting fresh. If you have a progress file, restore it from the home page.",
  unsaved: "Your progress can’t be saved in this browser right now, because its storage is full or blocked. Save it to a file from the home page before you close this tab.",
  trimmed: "This browser is running out of space, so your oldest games were removed. Your rating and lessons are safe.",
};

export function StorageNotice() {
  const problem = useStorageProblem();
  if (!problem) return null;
  return (
    <div className="notice" role="alert">
      <p>{MESSAGES[problem]}</p>
      {problem !== "unsaved" && <button type="button" className="link" onClick={dismissStorageProblem}>OK</button>}
    </div>
  );
}
