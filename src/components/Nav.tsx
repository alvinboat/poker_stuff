"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

const PLACES = [["/", "Home"], ["/guide", "Guide"], ["/drills", "Drills"], ["/play", "Play"], ["/glossary", "Glossary"]] as const;

/** Five cards on the board, with the fifth one filled in. */
export function Mark() {
  return (
    <svg className="mark" viewBox="0 0 41 16" aria-hidden="true">
      {[0, 8, 16, 24].map((x) => <rect key={x} x={x + 0.7} y="2.7" width="5.6" height="10.6" rx="1" />)}
      <rect x="32.5" y="1" width="7.5" height="14" rx="1.2" className="fifth" />
    </svg>
  );
}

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
      <Link href="/" className="brand"><Mark />Fifth Street</Link>
      <nav aria-label="Main">
        {PLACES.map(([href, name]) => (
          <Link key={href} href={href} aria-current={here(href) ? "page" : undefined}>{name}</Link>
        ))}
      </nav>
    </header>
  );
}
