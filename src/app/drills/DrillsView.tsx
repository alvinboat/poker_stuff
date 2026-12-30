"use client";
import Link from "next/link";
import { useState } from "react";
import { DRILLS } from "@/content/titles";
import { dueDrills, MIX_SIZE, openDrills } from "@/drills/mix";
import { useProgress } from "@/storage/useProgress";

export function DrillsView() {
  const p = useProgress();
  const [now] = useState(() => Date.now());
  const open = p ? openDrills(p) : [];
  const due = p ? dueDrills(p, now) : [];
  return (
    <div className="page">
      <h1>Drills</h1>
      <section className="mix">
        <div>
          <h2>Daily mix</h2>
          <p>
            {open.length === 0
              ? "Finish a day of the guide and its drills join the mix. Until then, pick any drill below."
              : `${MIX_SIZE} questions from days you've finished and skills you've missed, leaning toward what needs work.`}
          </p>
        </div>
        {open.length > 0 && <Link className="button primary" href="/drills/daily">Start</Link>}
      </section>
      <ul className="drill-list">
        {DRILLS.map((d) => {
          const s = p?.skills[d.id];
          return (
            <li key={d.id}>
              <Link href={`/drills/${d.id}`}>
                <strong>{d.title}</strong>
                <span>{d.asks}</span>
                <span className="muted">
                  {s?.seen ? `${Math.round((s.right / s.seen) * 100)}% right of ${s.seen}` : "Not tried yet"}
                  {s?.seen && due.includes(d.id) ? ", due now" : ""}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
