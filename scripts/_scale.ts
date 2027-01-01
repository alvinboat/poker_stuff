/** Temporary: the rating for each amount given up, at each level. */
import { ratingForLoss } from "@/grading/rating"; import c from "@/grading/calibration.json";
const at = [0, 0.03, 0.06, 0.1, 0.15, 0.2, 0.25, 0.3, 0.4, 0.6, 0.9, 1.3, 2, 3];
console.log("loss ", at.map((x) => String(x).padStart(5)).join(""));
for (const l of [1, 2, 3, 4, 5, 6] as const) console.log("L" + l + "   ", at.map((x) => String(Math.round(ratingForLoss(l, x))).padStart(5)).join(""), "  ", JSON.stringify((c as any)[l]));
