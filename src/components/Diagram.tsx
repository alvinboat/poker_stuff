import type { Diagram as Spec } from "@/content/lessons";
import { parseCards } from "@/engine/cards";
import type { Position } from "@/engine/table";
import { CAST, STYLE_NAMES, type Style } from "@/opponents/profile";
import { CardRow } from "./Card";
import { PORTRAITS } from "./cardArt";
import { RangeGrid } from "./RangeGrid";

export function Diagram({ spec }: { spec: Spec }) {
  switch (spec.kind) {
    case "seats": return <Seats />;
    case "rankings": return <Rankings />;
    case "types": return <Types />;
    case "portrait": return <figure className="margin portrait"><Portrait style={spec.who as Style} /><figcaption>{CAST[spec.who as Style]}</figcaption></figure>;
    case "range": return <RangeGrid spot={{ kind: spec.raiser ? "raised" : "open", position: spec.seat as Position, raiser: (spec.raiser as Position) ?? null }} />;
    case "boards":
      return (
        <div className="diagram boards">
          {spec.items.map((b) => (
            <figure key={b.board}><CardRow cards={parseCards(b.board.replaceAll("10", "T"))} /><figcaption>{b.label}</figcaption></figure>
          ))}
        </div>
      );
  }
}

const RING: { p: Position; group: string }[] = [
  { p: "BTN", group: "late" }, { p: "SB", group: "blind" }, { p: "BB", group: "blind" }, { p: "UTG", group: "early" }, { p: "UTG+1", group: "early" },
  { p: "UTG+2", group: "early" }, { p: "LJ", group: "middle" }, { p: "HJ", group: "middle" }, { p: "CO", group: "late" },
];

function Seats() {
  return (
    <figure className="diagram">
      <svg viewBox="0 0 640 300" role="img" aria-label="Nine seats around a table, clockwise from the button: small blind, big blind, under the gun, under the gun plus one, under the gun plus two, lojack, hijack, cutoff.">
        <ellipse cx="320" cy="150" rx="205" ry="88" className="table-top-line" />
        {RING.map(({ p, group }, i) => {
          const a = Math.PI / 2 + (i / 9) * 2 * Math.PI;
          const x = 320 + 245 * Math.cos(a);
          const y = 150 + 118 * Math.sin(a);
          return (
            <g key={p} className={`seat-dot ${group}`}>
              <circle cx={x} cy={y} r="25" />
              <text x={x} y={y + 4.5}>{p}</text>
            </g>
          );
        })}
        <text x="320" y="146" className="diagram-note">Play moves clockwise.</text>
        <text x="320" y="166" className="diagram-note">Darker seats act later and play more hands.</text>
      </svg>
      <figcaption>BTN button, SB small blind, BB big blind, UTG under the gun, LJ lojack, HJ hijack, CO cutoff.</figcaption>
    </figure>
  );
}

const RANKINGS: [string, string, string][] = [
  ["Straight flush", "9h8h7h6h5h", "Five in a row, all one suit. Ace-high is a royal flush."],
  ["Four of a kind", "QcQdQhQs4d", "All four of a rank."],
  ["Full house", "TsThTc6d6s", "Three of one rank and two of another."],
  ["Flush", "AdJd8d4d2d", "Five of one suit."],
  ["Straight", "8c7d6h5s4c", "Five in a row, mixed suits."],
  ["Three of a kind", "7s7h7dKcAs", "Three of a rank."],
  ["Two pair", "AcAs5h5dJc", "Two of one rank and two of another."],
  ["One pair", "KhKcTd7s3c", "Two of a rank."],
  ["High card", "AsQd9h6c3s", "None of the above."],
];
function Rankings() {
  return (
    <ol className="diagram rankings">
      {RANKINGS.map(([name, cards, note]) => (
        <li key={name}><CardRow cards={parseCards(cards)} size="sm" /><div><strong>{name}</strong><span>{note}</span></div></li>
      ))}
    </ol>
  );
}

const Portrait = ({ style }: { style: Style }) => (
  <svg viewBox="0 0 60 60" aria-hidden="true">{PORTRAITS[style].map(([cut, d]) => <path key={d} d={d} className={cut ? "portrait-cut" : undefined} />)}</svg>
);

/** The four kinds of player, each as the person who stands for it in the course. */
function Types() {
  const cell = (style: Style, does: string) => (
    <div>
      <Portrait style={style} />
      <p><strong>{CAST[style]}</strong>{STYLE_NAMES[style]}<span>{does}</span></p>
    </div>
  );
  return (
    <div className="diagram types">
      <span /><b>Passive: checks and calls</b><b>Aggressive: bets and raises</b>
      <b>Tight</b>{cell("nit", "Few hands, little betting")}{cell("solid", "Few hands, lots of betting")}
      <b>Loose</b>{cell("station", "Many hands, little betting")}{cell("maniac", "Many hands, lots of betting")}
    </div>
  );
}
