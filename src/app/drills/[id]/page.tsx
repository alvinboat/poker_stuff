import type { Metadata } from "next";
import { readLesson } from "@/content/lessons";
import { CHAPTERS, DRILLS, drillTitle } from "@/content/titles";
import { DrillRun } from "./DrillRun";

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => [{ id: "daily" }, ...DRILLS.map(({ id }) => ({ id }))];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  return { title: id === "daily" ? "Daily mix" : drillTitle(id) };
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  // The daily mix can bring back any quick-check question that was missed.
  const checks = id === "daily" ? CHAPTERS.flatMap((c) => readLesson(c.slug).check) : [];
  return <DrillRun id={id} checks={checks} />;
}
