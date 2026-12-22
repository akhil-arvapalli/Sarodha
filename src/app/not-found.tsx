import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-28">
      <p className="font-display text-[6rem] leading-none text-line-strong">
        404
      </p>
      <h1 className="mt-3 font-display text-[2.5rem] leading-tight text-ink">
        This page has wilted
      </h1>
      <p className="mt-3 max-w-md text-[14px] leading-relaxed text-ink-2">
        The page you&rsquo;re looking for doesn&rsquo;t exist or has been
        moved. Let&rsquo;s get you back to the fresh blooms.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/" className="btn-primary">
          Go home
          <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
        <Link href="/shop" className="btn-secondary">
          See today&rsquo;s list
        </Link>
      </div>
    </div>
  );
}
