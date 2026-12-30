import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { chapterTitle } from "@/content/titles";
import { RECIPES } from "@/practice/recipes";
import { PracticeView } from "./PracticeView";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(RECIPES).map((slug) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `Practice: ${chapterTitle((await params).slug)}` };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const r = RECIPES[slug];
  if (!r) notFound();
  return (
    <PracticeView
      info={{
        slug, kind: r.kind, brief: r.brief, tips: r.tips, count: r.count, goal: r.goal,
        playOn: r.kind === "spots" && r.playOn, level: r.kind === "game" ? r.level : null, guided: r.kind === "game" && Boolean(r.guided),
        ownSize: r.kind === "spots" && Boolean(r.ownSize), bare: slug === "customs",
      }}
    />
  );
}
