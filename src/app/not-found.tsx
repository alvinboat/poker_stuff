import Link from "next/link";
import { Joker } from "@/components/Card";

export default function NotFound() {
  return (
    <div className="page">
      <div className="margin"><Joker width={92} /></div>
      <h1>That card isn&rsquo;t in this deck</h1>
      <p className="lead">There&rsquo;s no page at this address. It may be mistyped.</p>
      <Link className="button primary" href="/">Go to the home page</Link>
    </div>
  );
}
