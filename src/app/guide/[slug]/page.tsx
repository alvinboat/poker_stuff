import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Diagram } from "@/components/Diagram";
import { QuestionCard } from "@/components/QuestionCard";
import { annotateHtml, makeMatcher } from "@/content/annotate";
import { readGlossary, readLesson } from "@/content/lessons";
import { CHAPTERS, PARTS } from "@/content/titles";
import { QuickCheck } from "./QuickCheck";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => CHAPTERS.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return { title: CHAPTERS.find((c) => c.slug === slug)?.title };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const index = CHAPTERS.findIndex((c) => c.slug === slug);
  if (index < 0) notFound();
  const chapter = CHAPTERS[index];
  const lesson = readLesson(slug);
  const matcher = makeMatcher(readGlossary());
  const seen = new Set<string>();
  const part = PARTS.findIndex((p) => p.chapters.includes(chapter));
  return (
    <article className="page lesson">
      <p className="muted"><Link href="/guide">Guide</Link>, part {part + 1}: {PARTS[part].title}</p>
      <h1>{chapter.title}</h1>
      <p className="lead">{lesson.intro}</p>
      {lesson.blocks.map((b, i) =>
        b.type === "text" ? <div key={i} className="prose" dangerouslySetInnerHTML={{ __html: annotateHtml(b.html, matcher, seen) }} />
        : b.type === "diagram" ? <Diagram key={i} spec={b.diagram} />
        : <section key={i} className="try" aria-label="Your turn"><QuestionCard q={b.question} /></section>,
      )}
      <QuickCheck chapter={chapter} questions={lesson.check} next={CHAPTERS[index + 1] ?? null} />
    </article>
  );
}
