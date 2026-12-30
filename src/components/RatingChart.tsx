import { MIN_HANDS, ratingOf, READY_RATING, type RatedHand } from "@/grading/rating";

/** Rating after each stretch of play, with the casino line for reference. */
export function RatingChart({ hands, rating }: { hands: readonly RatedHand[]; rating: number }) {
  const step = Math.max(5, Math.ceil(hands.length / 60));
  const points: { hand: number; rating: number }[] = [];
  for (let n = hands.length; n >= MIN_HANDS; n -= step) points.unshift({ hand: n, rating: ratingOf(hands.slice(0, n))! });
  const W = 720, H = 220, L = 48, R = 16, T = 12, B = 26;
  // The lowest line sits at or below the lowest rating, so the curve never runs along an unmarked edge.
  const low = Math.min(600, Math.floor(Math.min(...points.map((p) => p.rating)) / 300) * 300);
  const high = 1800;
  const lines = Array.from({ length: (high - low) / 300 + 1 }, (_, i) => low + i * 300);
  const x = (h: number) => L + ((h - points[0].hand) / Math.max(1, points[points.length - 1].hand - points[0].hand)) * (W - L - R);
  const y = (r: number) => T + (1 - (Math.min(r, high) - low) / (high - low)) * (H - T - B);
  const last = points[points.length - 1];
  return (
    <div className="rating">
      <p className="rating-now"><strong>{rating.toLocaleString("en-US")}</strong><span className="muted">over your last {Math.min(500, hands.length)} rated hands</span></p>
      {points.length > 1 && (
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Rating over time, now ${rating}. Casino ready is above 1,200.`}>
          {lines.map((r) => (
            <g key={r}>
              <line x1={L} x2={W - R} y1={y(r)} y2={y(r)} className={r === READY_RATING ? "ready-line" : "grid"} />
              <text x={L - 8} y={y(r) + 4} textAnchor="end">{r.toLocaleString("en-US")}</text>
            </g>
          ))}
          <text x={W - R} y={y(READY_RATING) - 6} textAnchor="end" className="ready-label">Casino ready</text>
          <polyline points={points.map((p) => `${x(p.hand)},${y(p.rating)}`).join(" ")} className="line" />
          <circle cx={x(last.hand)} cy={y(last.rating)} r="4.5" className="dot" />
          <text x={L} y={H - 6}>Hand {points[0].hand}</text>
          <text x={W - R} y={H - 6} textAnchor="end">Hand {last.hand}</text>
        </svg>
      )}
    </div>
  );
}
