import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DayCard } from "@/components/Card";
import { Diagram } from "@/components/Diagram";
import { QuestionCard } from "@/components/QuestionCard";
import { WorkedHand } from "@/components/WorkedHand";
import { annotateHtml, makeMatcher } from "@/content/annotate";
import { readGlossary, readLesson } from "@/content/lessons";
import { CHAPTERS, PARTS } from "@/content/titles";
import { RECIPES } from "@/practice/recipes";
import { PracticeLink } from "./PracticeLink";
import { QuickCheck } from "./QuickCheck";
import { WarmUp } from "./WarmUp";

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
  const week = PARTS.findIndex((p) => p.chapters.includes(chapter));
  const practice = RECIPES[slug];
  return (
    <article className="page lesson">
      <div className="margin day-margin">
        <DayCard day={index + 1} width={92} />
        <p><Link href="/guide">Week {week + 1}, day {index + 1}</Link><br />About {chapter.minutes} minutes</p>
      </div>
      <h1>{chapter.title}</h1>
      <p className="lead">{lesson.intro}</p>
      {index > 0 && <WarmUp slug={slug} />}
      {lesson.blocks.map((b, i) => {
        switch (b.type) {
          case "text": return <div key={i} className="prose" dangerouslySetInnerHTML={{ __html: annotateHtml(b.html, matcher, seen) }} />;
          case "diagram": return <Diagram key={i} spec={b.diagram} />;
          case "worked": return <WorkedHand key={i} title={b.worked.title} steps={b.worked.steps} />;
          case "more": return (
            <details key={i} className="more">
              <summary>Go deeper: {b.title}</summary>
              <div className="prose" dangerouslySetInnerHTML={{ __html: annotateHtml(b.html, matcher, new Set(seen)) }} />
            </details>
          );
          case "hand": return <section key={i} className="try" aria-label="Your turn"><p className="margin" aria-hidden="true">Your turn</p><QuestionCard q={b.question} /></section>;
        }
      })}
      {lesson.remember.length > 0 && (
        <section className="remember">
          <h2>Remember</h2>
          <ul>{lesson.remember.map((x) => <li key={x} dangerouslySetInnerHTML={{ __html: x }} />)}</ul>
        </section>
      )}
      {practice && (
        <PracticeLink slug={slug} kind={practice.kind} brief={practice.brief} count={practice.count} goal={practice.goal} guided={practice.kind === "game" && Boolean(practice.guided)} />
      )}
      <QuickCheck chapter={chapter} questions={lesson.check} next={CHAPTERS[index + 1] ?? null} />
    </article>
  );
}
