import type { Metadata } from "next";
import { readGlossary } from "@/content/lessons";
import { GlossaryView } from "./GlossaryView";

export const metadata: Metadata = { title: "Glossary" };
export default function Page() {
  return <GlossaryView terms={readGlossary()} />;
}
