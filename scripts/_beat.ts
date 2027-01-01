/** Temporary: every five-card board in the lessons with your cards: which starting hands beat you? */
import { readFileSync, readdirSync } from "node:fs";
import { parseCards } from "@/engine/cards"; import { evaluate } from "@/engine/evaluate";
for (const f of readdirSync("content/lessons")) { const t = readFileSync("content/lessons/" + f, "utf8");
  for (const m of t.matchAll(/```hand\n([\s\S]*?)```/g)) { const g = (k: string) => m[1].match(new RegExp(`^${k}: (.*)$`, "m"))?.[1];
    const hole = g("hole"), board = g("board"); if (!hole || !board) continue;
    const why = g("why") ?? ""; if (!/\bonly\b.*beat|beats you|can beat|nothing beats|best possible|nuts|can't be beat|unbeatable|beat you/i.test(why + (g("ask") ?? ""))) continue;
    const h = parseCards(hole.replace(/10/g, "T").replace(/\s/g, "")), b = parseCards(board.replace(/10/g, "T").replace(/\s/g, "")); const me = evaluate([...h, ...b]); const by = new Set<string>(); let n = 0;
    for (let i = 0; i < 52; i++) for (let j = i + 1; j < 52; j++) { if ([...h, ...b].includes(i) || [...h, ...b].includes(j)) continue; if (evaluate([i, j, ...b]) > me) { n++; const r = [i >> 2, j >> 2].sort((x, y) => y - x).map((c) => "23456789TJQKA"[c]).join(""); by.add(r); } }
    console.log(`${f.slice(0, -3)} | ${hole} on ${board} | ${n} ways: ${[...by].slice(0, 14).join(" ")}\n    ${why.slice(0, 230)}`); } }
