"use client";
import Link from "next/link";
import { useState } from "react";
import { RangeGrid, type ChartSpot } from "@/components/RangeGrid";
import { POSITION_NAMES, type Position } from "@/engine/table";
import { OPENING_SEATS } from "@/strategy/charts";

const SEATS: Position[] = [...OPENING_SEATS, "BB"];
const SITUATIONS: { kind: ChartSpot["kind"]; label: string; seats: Position[]; day: [string, string]; note: string }[] = [
  { kind: "open", label: "Folded to me", seats: OPENING_SEATS, day: ["starting-hands", "Day 5"], note: "Raise to 3 or 4 big blinds, or what’s normal at your table." },
  { kind: "limped", label: "A limp", seats: SEATS.slice(1), day: ["limps-and-blinds", "Day 7"], note: "Raise to 4 big blinds plus one for each limper, and one more from the blinds." },
  { kind: "raised", label: "A raise", seats: SEATS.slice(1), day: ["facing-raises", "Day 6"], note: "Re-raise to 3 times their raise if you act after them, 4 times if you don’t. To call, pairs up to tens need 15 times the call behind, and suited connectors 20. If the raise is bigger than $10, play as if it came from an earlier seat." },
  { kind: "threeBet", label: "I was re-raised", seats: OPENING_SEATS, day: ["facing-raises", "Day 6"], note: "Raise again to about two and a half times their re-raise. If they only re-raise with big pairs and AK, keep aces, kings, queens and AK, and fold the rest. If it’s only a few dollars more, call with everything you raised." },
];

export function ChartsView() {
  const [kind, setKind] = useState<ChartSpot["kind"]>("open");
  const [position, setPosition] = useState<Position>("BTN");
  const [from, setFrom] = useState<Position>("CO");
  const situation = SITUATIONS.find((x) => x.kind === kind)!;
  const seat = situation.seats.includes(position) ? position : situation.seats[0];
  const before = SEATS.slice(0, SEATS.indexOf(seat));
  const raiser = before.includes(from) ? from : before.at(-1)!;
  return (
    <div className="charts">
      <Pick label="What happened" options={SITUATIONS.map((x) => [x.kind, x.label])} value={kind} onPick={setKind} />
      {kind === "raised" && <Pick label="Who raised" options={SEATS.slice(0, -1).map((p) => [p, p])} value={raiser} onPick={(p) => { setFrom(p); if (SEATS.indexOf(p) >= SEATS.indexOf(seat)) setPosition(SEATS[SEATS.indexOf(p) + 1]); }} />}
      <Pick label="Your seat" options={(kind === "raised" ? SEATS.slice(SEATS.indexOf(raiser) + 1) : situation.seats).map((p) => [p, p])} value={seat} onPick={setPosition} />
      <RangeGrid spot={{ kind, position: seat, raiser: kind === "raised" ? raiser : null }} />
      <p>{situation.note} <Link href={`/guide/${situation.day[0]}`}>{situation.day[1]}</Link> explains why.</p>
      <p className="muted">The charts are for stacks of about 100 big blinds. Hands at the edge of a chart are close, so either play is fine.</p>
    </div>
  );
}

function Pick<T extends string>({ label, options, value, onPick }: { label: string; options: [T, string][]; value: T; onPick: (x: T) => void }) {
  return (
    <div className="pick" role="group" aria-label={label}>
      <span className="muted">{label}</span>
      <div className="choices">
        {options.map(([x, text]) => <button key={x} type="button" aria-pressed={x === value} title={x in POSITION_NAMES ? POSITION_NAMES[x as unknown as Position] : undefined} onClick={() => onPick(x)}>{text}</button>)}
      </div>
    </div>
  );
}
