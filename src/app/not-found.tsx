import Link from "next/link";

export default function NotFound() {
  return (
    <div className="page">
      <h1>That page doesn&rsquo;t exist</h1>
      <p className="lead">The address may be mistyped.</p>
      <Link className="button primary" href="/">Go to the home page</Link>
    </div>
  );
}
