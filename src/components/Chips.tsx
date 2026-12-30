const CHIPS = [
  { value: 100, cls: "chip-100" },
  { value: 25, cls: "chip-25" },
  { value: 5, cls: "chip-5" },
  { value: 1, cls: "chip-1" },
];

/** A dollar amount drawn as casino chips: $1 white, $5 red, $25 green, $100 black. */
export function Chips({ amount, label }: { amount: number; label?: string }) {
  let left = Math.round(amount);
  const piles = CHIPS.flatMap(({ value, cls }) => {
    const count = Math.floor(left / value);
    left -= count * value;
    return count ? [{ cls, count }] : [];
  });
  const tallest = Math.max(1, ...piles.map((p) => Math.min(p.count, 10)));
  const height = 9 + tallest * 4;
  return (
    <svg className="chips" width={piles.length * 23} height={height} viewBox={`0 0 ${piles.length * 23} ${height}`} role="img" aria-label={label ?? "Chips"}>
      {piles.map((p, x) =>
        Array.from({ length: Math.min(p.count, 10) }, (_, i) => (
          <g key={`${x}-${i}`} transform={`translate(${x * 23 + 1} ${height - 9 - i * 4})`} className={p.cls}>
            <path d="M0 3.5v2.8c0 1.7 4.5 2.7 10 2.7s10-1 10-2.7V3.5Z" className="chip-side" />
            <ellipse cx="10" cy="3.5" rx="10" ry="3.2" className="chip-top" />
            <ellipse cx="10" cy="3.5" rx="6" ry="1.8" className="chip-ring" />
          </g>
        )),
      )}
    </svg>
  );
}
