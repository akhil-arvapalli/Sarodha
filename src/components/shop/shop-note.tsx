import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { SarodhaMark } from "@/components/brand/mark";
import { SITE, TAKES_WHATSAPP } from "@/lib/site-config";
import { whatsappUrl } from "@/lib/whatsapp-order";

/**
 * The last place on the bench: for the visitor who has looked at everything
 * and not found it. It is the same size as a bouquet's photo so the grid
 * ends on a full row, and it says what a florist at a stall would say.
 */
export function ShopNote() {
  const ask = whatsappUrl(SITE.whatsapp, `Hello ${SITE.name}, I am looking for a bouquet for `);
  return (
    <aside
      aria-label="Ask for a bouquet made to order"
      className="relative flex aspect-[4/5] flex-col justify-between overflow-hidden rounded-[28px] bg-carbon-2 p-5 text-jasmine sm:p-6"
    >
      <SarodhaMark
        className="pointer-events-none absolute -bottom-6 -right-10 w-[78%] opacity-[0.16]"
        lotus="var(--color-lotus-pale)"
        veena="var(--color-lotus-pale)"
        hole="var(--color-carbon-2)"
      />
      <p className="relative font-display text-[clamp(1.35rem,1.05rem+1.2vw,1.9rem)] leading-[1.02]">
        Can&rsquo;t see the one you want?
      </p>
      <div className="relative">
        <p className="text-[14.5px] leading-snug text-jasmine/80">
          Tell us who it is for and what you would like to spend. We will tie
          one to order.
        </p>
        {TAKES_WHATSAPP ? (
          <a
            href={ask}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-marigold px-4 text-[14px] font-bold text-ink transition-transform duration-200 ease-[var(--ease-petal)] hover:-translate-y-0.5"
          >
            <MessageCircle className="h-4 w-4" aria-hidden />
            Ask on WhatsApp
          </a>
        ) : (
          <Link
            href="/contact"
            className="mt-4 inline-flex min-h-11 items-center rounded-full bg-marigold px-4 text-[14px] font-bold text-ink transition-transform duration-200 ease-[var(--ease-petal)] hover:-translate-y-0.5"
          >
            Talk to us
          </Link>
        )}
      </div>
    </aside>
  );
}
