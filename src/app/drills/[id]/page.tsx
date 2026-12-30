import type { Metadata } from "next";
import { DRILLS, drillTitle } from "@/content/titles";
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
  return <DrillRun id={id} />;
}
