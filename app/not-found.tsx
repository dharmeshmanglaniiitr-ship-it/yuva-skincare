import Link from "next/link";

export default function NotFound() {
  return (
    <div className="page-shell narrow">
      <p className="eyebrow">404</p>
      <h1 className="page-title">This page wandered off.</h1>
      <p>Return to the Yuva store to continue.</p>
      <Link className="button" href="/">Go home</Link>
    </div>
  );
}
