"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { ReviewFacts } from "@/coach/prompt";
import { CardRow, highFirst } from "@/components/Card";
import { Coach, useCoach } from "@/components/Coach";
import { FULL_HELP, PokerTable } from "@/components/PokerTable";
import { DecisionNote, VerdictTag } from "@/components/Verdict";
import { cardsLabel } from "@/engine/cards";
import { replay, STREET_NAMES } from "@/engine/table";
import { historyLines } from "@/game/history";
import { remember, remembered } from "@/game/graded";
import { framesBetween, viewOf, type FromWorker, type SavedHand, type TableView, type ToWorker } from "@/game/protocol";
import { READS, readFits, seenOf, typeWords } from "@/game/seen";
import { actionWords } from "@/grading/explain";
import { VERDICTS, type Decision, type Verdict } from "@/grading/grade";
import { MIN_HANDS, rateHand, ratingOf } from "@/grading/rating";
import { levelById } from "@/opponents/levels";
import type { SavedGame } from "@/storage/progress";
import { useProgress } from "@/storage/useProgress";

const HERO = 0;
const money = (x: number) => (x === 0 ? "$0" : `${x > 0 ? "+" : "−"}$${Math.abs(x)}`);
const sentence = (t: string) => t[0].toUpperCase() + t.slice(1);
const worst = (ds: Decision[]): Verdict | null => (ds.length ? VERDICTS[Math.max(...ds.map((d) => VERDICTS.indexOf(d.verdict)))] : null);

export function ReviewView({ id }: { id: string }) {
  const p = useProgress();
  const game = p?.games.find((g) => g.id === id);
  const [graded, setGraded] = useState<(Decision[] | null)[]>([]);
  // The open hand is part of the address, so the browser's Back button returns to the review.
  const router = useRouter();
  const query = useSearchParams();
  const wanted = Number(query.get("hand"));
  const open = wanted >= 1 && game && wanted <= game.hands.length ? { hand: wanted - 1, step: Number(query.get("step")) || 0 } : null;
  const scroll = useRef(0);
  const show = (next: { hand: number; step: number } | null) => {
    if (!open) scroll.current = window.scrollY;
    if (!next) return router.push(`/review/${id}`, { scroll: false });
    const to = `/review/${id}?hand=${next.hand + 1}&step=${next.step}`;
    // Moving between hands replaces the address, so Back still leads to the review.
    if (open) router.replace(to, { scroll: false });
    else router.push(to, { scroll: false });
  };
  const isOpen = open !== null;
  useLayoutEffect(() => {
    window.scrollTo(0, isOpen ? 0 : scroll.current);
  }, [isOpen]);
  const hands = game?.hands;
  const level = game?.level;

  // Grading is repeatable, so only the hands are stored. It runs in the background to keep the page responsive.
  useEffect(() => {
    if (!hands || !level) return;
    const out = hands.map((_, i) => remembered(id, i) ?? null);
    setGraded([...out]);
    const missing = out.flatMap((ds, i) => (ds ? [] : [i]));
    if (!missing.length) return;
    const w = new Worker(new URL("../../../game/worker.ts", import.meta.url), { type: "module" });
    w.onmessage = ({ data }: MessageEvent<FromWorker>) => {
      if (data.type !== "reviewed") return;
      const i = missing[data.hand];
      remember(id, i, data.decisions);
      out[i] = data.decisions;
      setGraded([...out]);
    };
    w.onerror = () => setGraded(out.map((ds) => ds ?? []));
    w.postMessage({ type: "review", level, records: missing.map((i) => hands[i].record) } satisfies ToWorker);
    return () => w.terminate();
  }, [hands, level, id]);

  if (!p) return <div className="page" aria-busy="true" />;
  if (!game) return <div className="page"><h1>Game not found</h1><p>Only your 30 most recent games are kept. <Link href="/play">Play a new one</Link>.</p></div>;

  if (open) {
    return <Replay key={open.hand} hand={game.hands[open.hand]} number={open.hand + 1} total={game.hands.length} decisions={graded[open.hand] ?? []} startAt={open.step}
      onClose={() => show(null)} onGo={(n) => show({ hand: n - 1, step: 0 })} />;
  }

  const finished = graded.filter((ds) => ds !== null);
  const ready = finished.length === game.hands.length;
  const all = graded.flatMap((ds, hand) => (ds ?? []).map((d) => ({ d, hand })));
  const costly = all.filter(({ d }) => d.verdict === "mistake" || d.verdict === "big mistake").sort((a, b) => b.d.loss - a.d.loss);
  const counted = graded.flatMap((ds, i) => (ds?.length && !game.hands[i].hinted ? [rateHand(game.level, ds)] : []));
  const rating = ratingOf(counted);
  return (
    <div className="page review">
      <p className="margin"><Link href="/play">Mock game</Link></p>
      <h1>Game review</h1>
      <p className="lead">{game.hands.length} {game.hands.length === 1 ? "hand" : "hands"} at level {game.level}, {levelById(game.level).name.toLowerCase()}. You finished {game.net === 0 ? "even" : `${game.net > 0 ? "up" : "down"} $${Math.abs(game.net)}`}.</p>
      {!ready ? <p role="status">Going over your hands: {finished.length} of {game.hands.length}.</p> : (
        <>
          <p className="tally">
            {all.length} {all.length === 1 ? "decision" : "decisions"}:{" "}
            {VERDICTS.map((v) => ({ v, n: all.filter(({ d }) => d.verdict === v).length })).filter(({ n }) => n > 0).map(({ v, n }, i) => (
              <span key={v}>{i > 0 && ", "}<span className={`verdict ${v.replace(" ", "-")}`}>{n} {v}{n > 1 && v.endsWith("mistake") ? "s" : ""}</span></span>
            ))}.
          </p>
          <p>{rating !== null
            ? <>You played this game at a rating of about <strong>{rating.toLocaleString("en-US")}</strong>.</>
            : counted.length >= MIN_HANDS ? "You folded nearly every hand, so there’s too little here to rate."
            : `A single game needs ${MIN_HANDS} rated hands for its own rating. These still count toward your overall one.`}</p>
          <section>
            <h2>Costliest mistakes</h2>
            {costly.length === 0 ? <p>None. Every decision was good or close.</p> : (
              <ol className="costly">
                {costly.slice(0, 5).map(({ d, hand }) => (
                  <li key={`${hand}-${d.step}`}>
                    <DecisionNote d={d} showCards />
                    <button type="button" className="link" onClick={() => show({ hand, step: d.step })}>Step through hand {hand + 1}</button>
                  </li>
                ))}
              </ol>
            )}
          </section>
          <div className="row"><Link className="button primary" href="/play">Play again</Link><Link className="button" href="/drills/daily">Practice what you missed</Link></div>
          {game.players && <Players game={game} />}
          <section>
            <h2>All hands</h2>
            <ol className="list hand-list">
              {game.hands.map((h, i) => {
                const w = worst(graded[i] ?? []);
                return (
                  <li key={i}><button type="button" onClick={() => show({ hand: i, step: 0 })}>
                    <span className="muted">{i + 1}</span>
                    <CardRow cards={highFirst(h.record.setup.holes[HERO])} size="xs" />
                    <span>{money(h.net)}</span>
                    <span>{w ? <VerdictTag verdict={w} /> : <span className="muted">No decision</span>}</span>
                    <span className="muted">{h.hinted ? "Hint used, not rated" : ""}</span>
                  </button></li>
                );
              })}
            </ol>
          </section>
        </>
      )}
    </div>
  );
}

/** Who was at the table, next to what the learner thought of them. */
function Players({ game }: { game: SavedGame }) {
  const rows = Object.entries(game.players ?? {}).map(([name, style]) => ({ name, style, seen: seenOf(game.hands, name), read: READS.find((r) => r.id === game.reads?.[name]) }));
  const guessed = rows.filter((r) => r.read);
  const right = guessed.filter((r) => readFits(r.read!.id, r.style)).length;
  return (
    <section>
      <h2>Who you played against</h2>
      <p>{guessed.length ? `You read ${right} of ${guessed.length} right.` : "During a game, click a player’s name to see what they’ve shown you and to note what kind of player you think they are."}</p>
      <table className="players">
        <thead><tr><th>Player</th><th>Played</th><th>Raised</th>{guessed.length > 0 && <th>Your read</th>}<th>Type</th></tr></thead>
        <tbody>
          {rows.map(({ name, style, seen, read }) => (
            <tr key={name}>
              <td>{name}</td><td>{seen.played} of {seen.hands}</td><td>{seen.raised}</td>
              {guessed.length > 0 && <td>{read ? read.name : "\u2013"}</td>}
              <td>{typeWords(style)}{read && (readFits(read.id, style) ? <span className="yes"> Right</span> : <span className="no"> Not quite</span>)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

function Replay({ hand, number, total, decisions, startAt, onClose, onGo }: {
  hand: SavedHand; number: number; total: number; decisions: Decision[]; startAt: number; onClose: () => void; onGo: (n: number) => void;
}) {
  const [showAll, setShowAll] = useState(false);
  const coach = useCoach();
  // Every moment of the hand: each choice, plus the closing action and new cards of each street.
  const moments = useMemo(() => {
    const reveal = showAll ? "all" : "showdown";
    const out: { view: TableView; step: number | null }[] = [];
    let state = replay(hand.record, 0);
    out.push({ view: viewOf(state, hand.names, HERO, reveal), step: 0 });
    for (let n = 1; n <= hand.record.actions.length; n++) {
      const next = replay(hand.record, n);
      for (const view of framesBetween(state, next, hand.names, HERO, showAll ? "all" : "hero")) out.push({ view, step: null });
      out.push({ view: viewOf(next, hand.names, HERO, reveal), step: n });
      state = next;
    }
    return out;
  }, [hand, showAll]);
  const last = moments.length - 1;
  const momentOf = (action: number) => Math.max(0, moments.findIndex((m) => m.step === action));
  const [step, setStep] = useState(() => momentOf(startAt));
  const { view, step: action } = moments[Math.min(step, last)];
  // The decision about to be made here.
  const index = decisions.findIndex((d) => d.step === action);
  const d = decisions[index];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (/INPUT|TEXTAREA/.test((e.target as HTMLElement).tagName)) return;
      if (e.key === "ArrowRight") setStep((s) => Math.min(last, s + 1));
      if (e.key === "ArrowLeft") setStep((s) => Math.max(0, s - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [last]);

  const facts = async (): Promise<ReviewFacts> => ({
    history: historyLines(replay(hand.record), hand.names),
    cards: cardsLabel(hand.record.setup.holes[HERO]),
    focus: index >= 0 ? index : null,
    decisions: decisions.map((x) => ({
      street: STREET_NAMES[x.street], played: actionWords(x.action, x.street, x.toCall > 0), better: actionWords(x.best, x.street, x.toCall > 0),
      verdict: x.verdict, why: x.why, equity: x.numbers?.equity ?? null, required: x.numbers && x.toCall ? x.numbers.required : null,
      options: x.numbers?.options.map((o) => `${actionWords(o.action, x.street, x.toCall > 0)} ${o.ev >= 0 ? "+" : "-"}$${Math.abs(o.ev).toFixed(1)}`) ?? [],
    })),
  });

  return (
    <div className="play replay">
      <div className="play-bar">
        <button type="button" className="link" onClick={onClose}>Back to the review</button>
        <span>Hand {number} of {total}</span>
        <label><input type="checkbox" checked={showAll} onChange={(e) => setShowAll(e.target.checked)} /> Show everyone’s cards</label>
        <button type="button" className="link" disabled={number === 1} onClick={() => onGo(number - 1)}>Previous hand</button>
        <button type="button" className="link" disabled={number === total} onClick={() => onGo(number + 1)}>Next hand</button>
      </div>
      <PokerTable view={view} help={FULL_HELP} handKey={number} />
      <p className="news centered" role="status">{view.log.at(-1)}</p>
      <div className="controls row">
        <button type="button" onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0}>Back</button>
        <button type="button" className="primary" onClick={() => setStep(Math.min(last, step + 1))} disabled={step === last}>Next</button>
        {decisions.length > 0 && <button type="button" onClick={() => setStep(momentOf((decisions.find((x) => momentOf(x.step) > step) ?? decisions[0]).step))}>Go to your next decision</button>}
      </div>
      {d && <section className="feedback"><DecisionNote d={d} />{d.numbers && <Numbers d={d} />}</section>}
      {coach && <section className="feedback"><h2>Ask the coach</h2><Coach mode="review" getFacts={facts} placeholder="Why was this wrong? What if I had position?" /></section>}
    </div>
  );
}

function Numbers({ d }: { d: Decision }) {
  const n = d.numbers!;
  return (
    <table className="numbers">
      <caption>Average result of each option, compared with folding</caption>
      <tbody>
        {n.options.map((o) => (
          <tr key={JSON.stringify(o.action)} className={JSON.stringify(o.action) === JSON.stringify(d.action) ? "chosen" : ""}>
            <th scope="row">{sentence(actionWords(o.action, d.street, d.toCall > 0))}</th>
            <td>{Math.abs(o.ev) < 0.05 ? "$0" : `${o.ev > 0 ? "+" : "−"}$${Math.abs(o.ev).toFixed(1)}`}</td>
            <td className="muted">{JSON.stringify(o.action) === JSON.stringify(d.action) ? "Your choice" : ""}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
