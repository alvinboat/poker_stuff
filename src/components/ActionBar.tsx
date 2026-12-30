"use client";
import { useState } from "react";
import type { Action, LegalActions } from "@/engine/table";
import type { TableView } from "@/game/protocol";

/** Fold, check or call, and bet or raise, with an amount. `onAct` returns false if the click came too soon. */
export function ActionBar({ legal, view, help, onAct }: { legal: LegalActions; view: TableView; help: { pot: boolean; bets: boolean }; onAct: (a: Action) => boolean }) {
  const base = Math.max(...view.seats.map((s) => s.bet));
  const clamp = (x: number) => Math.max(legal.minTo, Math.min(legal.maxTo, Math.round(x)));
  const potAfterCall = view.pot + legal.callAmount;
  // A starting amount based on the pot would give the pot away, so without that help the size is yours to choose.
  const start = view.street === 0 ? (base <= view.bigBlind ? view.bigBlind * 3 : base * 3) : help.pot ? base + potAfterCall * 0.5 : null;
  const [amount, setAmount] = useState(start === null ? "" : String(clamp(start)));
  const [sent, setSent] = useState(false);
  const value = Number(amount);
  const valid = amount.trim() !== "" && Number.isInteger(value) && value >= legal.minTo && value <= legal.maxTo;
  const send = (a: Action) => {
    if (!sent && onAct(a)) setSent(true);
  };
  const betting = base === 0;
  const presets: [string, number][] = help.pot && view.street > 0
    ? [["⅓ pot", base + potAfterCall / 3], ["½ pot", base + potAfterCall / 2], ["¾ pot", base + potAfterCall * 0.75], ["Pot", base + potAfterCall]]
    : [];
  const all = view.seats[0].stack;
  return (
    <div className="actions">
      <span className="slot">{!legal.canCheck && <button type="button" disabled={sent} onClick={() => send({ type: "fold" })}>Fold <kbd>F</kbd></button>}</span>
      <span className="slot">
        <button type="button" disabled={sent} onClick={() => send({ type: legal.canCheck ? "check" : "call" })}>
          {legal.canCheck ? "Check" : legal.callAmount === all ? `Call all in${help.bets ? ` $${all}` : ""}` : help.bets ? `Call $${legal.callAmount}` : "Call"} <kbd>C</kbd>
        </button>
      </span>
      <form className="raise" onSubmit={(e) => { e.preventDefault(); if (valid) send({ type: "raise", to: value }); }}>
        {legal.canRaise && (
          <>
            <button type="submit" className="primary" disabled={sent || !valid}>
              {valid && value === legal.maxTo ? "All in" : betting ? "Bet" : "Raise to"}{valid ? ` $${value}` : ""}
            </button>
            <label>$<input type="number" inputMode="numeric" step={1} min={legal.minTo} max={legal.maxTo} value={amount} onChange={(e) => setAmount(e.target.value)} onWheel={(e) => e.currentTarget.blur()} aria-invalid={!valid && amount !== ""} aria-label={betting ? "Bet amount" : "Raise to amount"} /></label>
            <input type="range" min={legal.minTo} max={legal.maxTo} value={valid ? value : legal.minTo} onChange={(e) => setAmount(e.target.value)} aria-label="Amount slider" />
            <span className="presets">
              {valid || amount === "" ? (
                <>
                  {amount === "" && <span className="muted">Type an amount or use the slider.</span>}
                  {presets.map(([name, x]) => <button key={name} type="button" className="link" onClick={() => setAmount(String(clamp(x)))}>{name}</button>)}
                  <button type="button" className="link" onClick={() => setAmount(String(legal.maxTo))}>All in</button>
                </>
              ) : <span className="error" role="alert">Enter a whole number from ${legal.minTo} to ${legal.maxTo}.</span>}
            </span>
          </>
        )}
      </form>
    </div>
  );
}
