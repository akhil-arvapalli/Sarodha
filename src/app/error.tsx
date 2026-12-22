"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto max-w-xl px-4 py-28">
      <h1 className="font-display text-[2.5rem] leading-tight text-ink">
        Something wilted.
      </h1>
      <p className="mt-3 max-w-md text-[14px] leading-relaxed text-ink-2">
        That page hit a problem. Try again, or head back to the shop.
      </p>
      <div className="mt-8 flex gap-3">
        <button onClick={reset} className="btn-primary">
          Try again
        </button>
        <Link href="/" className="btn-secondary">
          Home
        </Link>
      </div>
    </div>
  );
}
