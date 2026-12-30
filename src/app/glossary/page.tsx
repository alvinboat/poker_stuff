import type { Metadata } from "next";
import { readGlossary } from "@/content/lessons";
import { GlossaryView } from "./GlossaryView";

export const metadata: Metadata = { title: "Glossary" };
const TOPICS = ["Cards and hands", "Betting and the pot", "Seats and position", "Draws and odds", "Strategy", "Players", "The poker room", "Table talk"];

export default function Page() {
  const terms = readGlossary();
  return <GlossaryView terms={terms} topics={TOPICS.filter((t) => terms.some((x) => x.topic === t))} />;
}
