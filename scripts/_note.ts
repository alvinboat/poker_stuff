/** Temporary: what a practice table says after a wrong check or fold. <slug> */
import { PracticeRun } from "@/practice/run";
const run = new PracticeRun(process.argv[2], 5);
for (let i = 0; i < 14; i++) {
  const d = run.place(run.prepare());
  const st = run.act({ type: d.view.seats[0].bet === Math.max(...d.view.seats.map((x) => x.bet)) ? "check" : "fold" });
  if (st.feedback && !st.feedback.good) console.log(st.feedback.note, "| best", JSON.stringify(st.feedback.decision.best));
}
