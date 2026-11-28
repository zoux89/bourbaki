"use client";

import Link from "next/link";

/** Shown when a page throws while rendering. Offers a retry and a way out. */
export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main id="main" className="min-h-dvh flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-card border-2 border-border rounded-2xl shadow-nb p-6">
        <h1 className="text-2xl font-bold text-foreground mb-2">
          Something went wrong
        </h1>
        <p className="text-muted mb-6">
          The page could not be displayed. Trying again usually fixes it.
        </p>
        <div className="flex gap-3 pb-1 pr-1">
          <button
            type="button"
            onClick={reset}
            className="flex-1 bg-primary text-white border-2 border-border rounded-2xl py-2 font-semibold shadow-nb hover:shadow-nb-sm hover:translate-x-0.5 hover:translate-y-0.5 transition-all"
          >
            Try again
          </button>
          <Link
            href="/"
            className="flex-1 text-center text-foreground border-2 border-border rounded-2xl py-2 font-semibold shadow-nb hover:shadow-nb-sm hover:translate-x-0.5 hover:translate-y-0.5 transition-all"
          >
            Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}
