import type { Metadata } from "next";
import { PracticeView } from "@/app/practice/[slug]/PracticeView";
import { DRILLS, drillTitle, TABLE_DRILLS, type TableDrillId } from "@/content/titles";
import { TABLE_RECIPES } from "@/practice/tableDrills";
import { DrillRun } from "./DrillRun";

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => [{ id: "daily" }, ...[...DRILLS, ...TABLE_DRILLS].map(({ id }) => ({ id }))];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  return { title: id === "daily" ? "Daily mix" : drillTitle(id) };
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  const table = TABLE_RECIPES[id as TableDrillId];
  if (!table) return <DrillRun id={id} />;
  const { kind, brief, tips, count, goal } = table;
  return <PracticeView info={{ slug: id, kind, brief, tips, count, goal, playOn: false, level: null, guided: false, ownSize: false, bare: false }} />;
}
