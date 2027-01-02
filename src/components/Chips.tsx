const CHIPS = [
  { value: 100, cls: "chip-100" },
  { value: 25, cls: "chip-25" },
  { value: 5, cls: "chip-5" },
  { value: 1, cls: "chip-1" },
];
/** Drawn width of a stack and height of one chip. */
const W = 31;
const STEP = 6;

/** A dollar amount drawn as casino chips: $1 white, $5 red, $25 green, $100 black. */
export function Chips({ amount, label }: { amount: number; label?: string }) {
  let left = Math.round(amount);
  const piles = CHIPS.flatMap(({ value, cls }) => {
    const count = Math.floor(left / value);
    left -= count * value;
    return count ? [{ value, cls, count }] : [];
  });
  const tallest = Math.max(1, ...piles.map((p) => Math.min(p.count, 8)));
  const height = 13 + tallest * STEP;
  return (
    <svg className="chips" width={piles.length * W} height={height} viewBox={`0 0 ${piles.length * W} ${height}`} role="img" aria-label={label ?? "Chips"}>
      {piles.map((p, x) => (
        <g key={p.value} className={p.cls}>
          {Array.from({ length: Math.min(p.count, 8) }, (_, i) => (
            <g key={i} transform={`translate(${x * W + 1} ${height - 14 - i * STEP})`}>
              <path d="M0.5 4.5v4c0 2.3 6.2 4 14 4s14-1.7 14-4v-4Z" className="chip-side" />
              <ellipse cx="14.5" cy="4.5" rx="14" ry="4.2" className="chip-top" />
            </g>
          ))}
          <text x={x * W + 15.5} y={height - 14 - (Math.min(p.count, 8) - 1) * STEP + 7.4} className="chip-value">{p.value}</text>
        </g>
      ))}
    </svg>
  );
}

/** A chip seen from above, with a level on it. Levels use the colors of bigger and bigger chips. */
export function LevelChip({ level }: { level: number }) {
  return (
    <svg className={`level-chip level-${level}`} width="42" height="42" viewBox="-20.5 -20.5 41 41" aria-hidden="true">
      <circle r="19.8" className="level-body" />
      {[0, 60, 120, 180, 240, 300].map((a) => <path key={a} d="M-4.5-19.3A19.8 19.8 0 0 1 4.5-19.3L3.3-14.2A14.6 14.6 0 0 0-3.3-14.2Z" transform={`rotate(${a})`} className="level-spot" />)}
      <circle r="13" className="level-face" />
      <text y="5.8">{level}</text>
    </svg>
  );
}

/** What each color is worth, for tables that don't print amounts. */
export function ChipKey() {
  return (
    <span className="chip-key">
      {[...CHIPS].reverse().map((c) => <span key={c.value}><Chips amount={c.value} label="" />${c.value}</span>)}
    </span>
  );
}
