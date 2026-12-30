import { CHAPTERS } from "@/content/titles";
import { readLesson } from "@/content/lessons";

export const dynamic = "force-static";

/** Every quick-check question, for the daily mix and warm-ups. Loaded only when needed. */
export function GET() {
  return Response.json(CHAPTERS.flatMap((c) => readLesson(c.slug).check));
}
