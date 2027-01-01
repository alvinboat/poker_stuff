/** Temporary: seconds per range question. */
import { rangeQuiz } from "@/practice/quizzes"; import { seededRng } from "@/engine/rng";
const rng = seededRng(11); const t: number[] = [];
for (let i = 0; i < 14; i++) { const a = process.cpuUsage().user; rangeQuiz(rng); t.push((process.cpuUsage().user - a) / 1e6); }
console.log(t.map((x) => x.toFixed(1)).join(" "));
