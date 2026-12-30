"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

const PLACES = [["/", "Home"], ["/guide", "Guide"], ["/drills", "Drills"], ["/play", "Play"], ["/glossary", "Glossary"]] as const;

export function Nav() {
  const path = usePathname();
  // Links leave the page where it is when it was only scrolled a little, which hides the menu.
  useEffect(() => {
    if (!location.hash && window.scrollY > 0 && window.scrollY < 200) window.scrollTo(0, 0);
  }, [path]);
  const here = (href: string) =>
    href === "/" ? path === "/" : path.startsWith(href) || (href === "/play" && path.startsWith("/review"));
  return (
    <header className="nav">
      <Link href="/" className="brand">Fifth Street</Link>
      <nav aria-label="Main">
        {PLACES.map(([href, name]) => (
          <Link key={href} href={href} aria-current={here(href) ? "page" : undefined}>{name}</Link>
        ))}
      </nav>
    </header>
  );
}
