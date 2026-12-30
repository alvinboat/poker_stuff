/**
 * Checks lessons as you write them: answers, worked hands, pot sizes, length.
 *   npx tsx scripts/check-lessons.ts [slug ...]
 */
import { existsSync, readFileSync } from "node:fs";
import { annotateHtml, makeMatcher } from "@/content/annotate";
import { readGlossary, readLesson } from "@/content/lessons";
import { CHAPTERS } from "@/content/titles";
import { verifyLesson } from "@/content/verify";

const wanted = process.argv.slice(2);
const matcher = makeMatcher(readGlossary());
let words = 0;
let failed = 0;
for (const { slug } of CHAPTERS) {
  if ((wanted.length && !wanted.includes(slug)) || !existsSync(`content/lessons/${slug}.md`)) continue;
  try {
    const l = readLesson(slug);
    const prose = readFileSync(`content/lessons/${slug}.md`, "utf8").replace(/^```[\s\S]*?^```$/gm, "").split(/\s+/).length;
    words += prose;
    const seen = new Set<string>();
    for (const b of l.blocks) if (b.type === "text" || b.type === "more") annotateHtml(b.html, matcher, seen);
    const count = (t: string) => l.blocks.filter((b) => b.type === t).length;
    const problems = verifyLesson(l);
    failed += problems.length;
    const verified = [...l.check, ...l.blocks.flatMap((b) => (b.type === "hand" ? [b.question] : []))].filter((q) => q.verify).length;
    console.log(`${slug}: ${prose} words, ${count("hand")} hands, ${count("worked")} worked, ${l.check.length} check questions, ${verified} verified${problems.length ? "" : ", ok"}`);
    for (const p of problems) console.log(`  - ${p}`);
  } catch (e) {
    failed++;
    console.log(`${slug}: ${(e as Error).message}`);
  }
}
console.log(`${words} words, ${failed} problems`);
