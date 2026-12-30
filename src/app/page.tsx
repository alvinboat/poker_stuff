import type { Metadata } from "next";
import { HomeView } from "./HomeView";

export const metadata: Metadata = { title: { absolute: "Fifth Street" } };
export default function Page() {
  return <HomeView />;
}
