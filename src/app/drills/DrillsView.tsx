"use client";
import Link from "next/link";
import { useState } from "react";
import { dayOf, DRILLS, TABLE_DRILLS } from "@/content/titles";
import { dueDrills, openDrills } from "@/drills/mix";
import { useProgress } from "@/storage/useProgress";

export function DrillsView() {
  const p = useProgress();
  const [now] = useState(() => Date.now());
  const open = p ? openDrills(p) : [];
  const due = p ? dueDrills(p, now) : [];
  return (
    <div className="page">
      <h1>Drills</h1>
      <p className="lead">Sets of ten, at a real table or on one skill at a time.</p>
      {open.length > 0 && (
        <ul className="list rows">
          <li className="next">
            <Link href="/drills/daily">
              <strong>Daily mix</strong>
              <span>A bit of everything from the days you’ve finished, leaning toward what you miss.</span>
              <span className="list-end">{due.length > 0 ? "Due now" : "Up to date"}</span>
            </Link>
          </li>
        </ul>
      )}
      <section>
        <h2>At the table</h2>
        <p>You’re dropped into a real hand. Read the seats, the stacks and the betting, then pick the right play.</p>
        <ul className="list rows">
          {TABLE_DRILLS.map((d) => {
            const s = p?.skills[d.id];
            const last = d.days[d.days.length - 1];
            return (
              <li key={d.id}>
                <Link href={`/drills/${d.id}`}>
                  <strong>{d.title}</strong>
                  <span>{d.asks}</span>
                  <span className="list-end">{s?.seen ? `${Math.round((s.right / s.seen) * 100)}% right of ${s.seen}` : p && !p.lessons[last]?.done ? `Best after day ${dayOf(last)}` : "Not tried yet"}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
      <section>
        <h2>One skill at a time</h2>
        <ul className="list rows">
          {DRILLS.map((d) => {
            const s = p?.skills[d.id];
            return (
              <li key={d.id}>
                <Link href={`/drills/${d.id}`}>
                  <strong>{d.title}</strong>
                  <span>{d.asks}</span>
                  <span className="list-end">
                    {s?.seen ? `${Math.round((s.right / s.seen) * 100)}% right of ${s.seen}` : "Not tried yet"}
                    {s?.seen && due.includes(d.id) ? ", due now" : ""}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
      {p && open.length === 0 && <p className="after-list">Once you’ve finished a day or two of the guide, a daily mix appears here too.</p>}
    </div>
  );
}
