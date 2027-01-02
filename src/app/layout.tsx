import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/besley/index.css";
import "@fontsource-variable/literata/opsz.css";
import "@fontsource-variable/literata/opsz-italic.css";
import "@fontsource-variable/instrument-sans/index.css";
import "./globals.css";
import { Nav } from "@/components/Nav";
import { StorageNotice } from "@/components/StorageNotice";
import { TermProvider } from "@/components/Terms";
import { readGlossary } from "@/content/lessons";

export const metadata: Metadata = {
  title: { default: "Fifth Street", template: "%s | Fifth Street" },
  description: "Learn No-Limit Texas Hold’em in 30 days, from the first deal to balanced play.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const terms = readGlossary().map(({ id, term, also, quiet, def }) => ({ id, term, also, quiet, def }));
  return (
    <html lang="en">
      <body>
        <TermProvider terms={terms}>
          <Nav />
          <StorageNotice />
          <main>{children}</main>
        </TermProvider>
      </body>
    </html>
  );
}
