"use client";
import { useEffect, useRef, useState } from "react";
import type { CoachRequest, Turn } from "@/coach/prompt";
import { Annotated } from "./Terms";

/** Longest stretch of conversation sent with each question. Odd, so it starts with a question. */
const REMEMBER = 21;
const TROUBLE = "The coach had a problem answering. Try again.";

let enabled: Promise<boolean> | null = null;
/** True once we know a key is set up. The app works the same without one. */
export function useCoach(): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => {
    enabled ??= fetch("/api/coach").then((r) => r.json()).then((x) => x.enabled === true).catch(() => {
      // Ask again next time rather than hiding the coach until a reload.
      enabled = null;
      return false;
    });
    let live = true;
    void enabled.then((x) => live && setOn(x));
    return () => { live = false; };
  }, []);
  return on;
}

/** A short conversation about one hand. `getFacts` supplies the app's numbers for each question. */
export function Coach({ mode, getFacts, onAnswer, opener, placeholder }: {
  mode: CoachRequest["mode"];
  getFacts: () => Promise<CoachRequest["facts"]>;
  /** Called when an answer starts to arrive. */
  onAnswer?: () => void;
  /** Sent straight away, for the hint button. */
  opener?: string;
  placeholder: string;
}) {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const abort = useRef<AbortController | null>(null);
  const opened = useRef(false);

  const ask = async (text: string) => {
    if (busy || !text.trim()) return;
    const history: Turn[] = [...turns, { role: "user", content: text.trim() }];
    setTurns([...history, { role: "assistant", content: "" }]);
    setDraft("");
    setError("");
    setBusy(true);
    const control = (abort.current = new AbortController());
    try {
      const facts = await getFacts();
      const res = await fetch("/api/coach", {
        method: "POST", signal: control.signal, headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, facts, messages: history.slice(-REMEMBER) }),
      });
      if (!res.ok || !res.body) {
        const said = res.headers.get("content-type")?.startsWith("text/plain") ? await res.text() : "";
        throw new Error(said || TROUBLE);
      }
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      let answer = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        if (!answer) onAnswer?.();
        answer += value;
        setTurns([...history, { role: "assistant", content: answer }]);
      }
      if (!answer.trim()) throw new Error(TROUBLE);
    } catch (e) {
      if (control.signal.aborted) return;
      setTurns(turns);
      setDraft(text);
      setError(e instanceof TypeError ? "The coach can’t be reached. Check that the app is still running." : e instanceof Error ? e.message : TROUBLE);
    } finally {
      if (!control.signal.aborted) setBusy(false);
    }
  };

  useEffect(() => {
    if (opener && !opened.current) {
      opened.current = true;
      void ask(opener);
    }
    return () => {
      // Leaving stops the answer, so nothing more is spent on it.
      abort.current?.abort();
      opened.current = false;
    };
    // The opener is sent once, when the panel first appears.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="coach">
      <div className="coach-log" aria-live="polite">
        {turns.map((t, i) => (
          <p key={i} className={t.role}>{t.role === "assistant" ? (t.content ? <Annotated text={t.content} /> : "Thinking…") : t.content}</p>
        ))}
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      <form onSubmit={(e) => { e.preventDefault(); void ask(draft); }}>
        <input value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={500} placeholder={placeholder} aria-label="Ask the coach" />
        <button type="submit" disabled={busy || !draft.trim()}>Ask</button>
      </form>
    </div>
  );
}
