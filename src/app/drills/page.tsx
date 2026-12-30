import type { Metadata } from "next";
import { DrillsView } from "./DrillsView";

export const metadata: Metadata = { title: "Drills" };
export default function Page() {
  return <DrillsView />;
}
