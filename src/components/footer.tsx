import Link from "next/link";
import type { Route } from "next";
import { Phone, Mail, Clock, MapPin } from "lucide-react";
import { SITE, TAKES_ONLINE, TAKES_WHATSAPP } from "@/lib/site-config";
import { Seal } from "@/components/seal";
import { Magnet } from "@/components/interactive/Magnet";
import { SarodhaMark } from "@/components/brand/mark";

type FooterLink = { href: Route; label: string };

const shopLinks: FooterLink[] = [
  { href: "/shop", label: "All flowers" },
  { href: "/decorations", label: "Event decoration" },
  { href: "/cart", label: "Cart" },
  // accounts only exist when orders can be paid for on the site itself
  ...(TAKES_ONLINE ? [{ href: "/account" as Route, label: "My orders" }] : []),
];

const studioLinks: FooterLink[] = [
  { href: "/contact", label: "Contact and FAQ" },
  ...(TAKES_ONLINE ? [{ href: "/login" as Route, label: "Sign in" }] : []),
];

/** One line saying how orders are taken, for whichever ways are switched on. */
const HOW_TO_ORDER =
  TAKES_WHATSAPP && TAKES_ONLINE
    ? "Order on WhatsApp, or pay online by UPI, card or netbanking"
    : TAKES_ONLINE
      ? "Payments by Razorpay: UPI, cards, netbanking"
      : "Orders by WhatsApp, delivered across Bengaluru";

export function Footer() {
  const linkClass = "text-jasmine/75 transition-colors hover:text-marigold";
  return (
    <footer className="bg-ink text-jasmine">
      {/* one last nudge */}
      <div className="grain relative bg-leaf">
        <div className="relative z-[1] mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-10 gap-y-6 px-4 py-12 sm:px-6 lg:py-16">
          <p className="font-display text-[clamp(2rem,1.3rem+3vw,3.5rem)] leading-[0.98]">
            Someone is waiting for flowers.
          </p>
          <div className="flex items-center gap-6">
            <Seal text="Order by 2 PM ✿ " size={104} className="hidden sm:block" />
            <Magnet>
              <Link href="/shop" className="btn-accent">
                Shop today&rsquo;s bouquets
              </Link>
            </Magnet>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="flex items-center gap-3">
              <SarodhaMark className="h-12 w-auto" lotus="var(--color-lotus)" veena="var(--color-marigold)" hole="var(--color-ink)" />
              <span className="font-wordmark text-[40px] leading-none text-lotus-pale">Sarodha</span>
            </p>
            <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-jasmine/75">
              A flower studio in Bengaluru. Bouquets are tied by hand the
              morning they go out, and delivered the same day if you order
              before 2 PM.
            </p>
          </div>

          <div className="md:col-span-2">
            <h2 className="text-[13px] font-semibold text-jasmine/55">Shop</h2>
            <ul className="mt-4 space-y-3 text-[15px]">
              {shopLinks.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className={linkClass}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2">
            <h2 className="text-[13px] font-semibold text-jasmine/55">Studio</h2>
            <ul className="mt-4 space-y-3 text-[15px]">
              {studioLinks.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className={linkClass}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h2 className="text-[13px] font-semibold text-jasmine/55">Reach us</h2>
            <ul className="mt-4 space-y-3 text-[15px] text-jasmine/75">
              <li className="flex items-start gap-2.5">
                <Phone className="mt-1 h-4 w-4 shrink-0 text-marigold" aria-hidden />
                <a href={`tel:${SITE.phoneTel}`} className={linkClass}>
                  {SITE.phoneDisplay}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-1 h-4 w-4 shrink-0 text-marigold" aria-hidden />
                <a href={`mailto:${SITE.email}`} className={linkClass}>
                  {SITE.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="mt-1 h-4 w-4 shrink-0 text-marigold" aria-hidden />
                {SITE.hours}
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-1 h-4 w-4 shrink-0 text-marigold" aria-hidden />
                {SITE.studio}
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-jasmine/20 pt-6 text-[13px] text-jasmine/55 sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} Sarodha Flower Studio</span>
          <span>
            {HOW_TO_ORDER}
          </span>
        </div>
      </div>
    </footer>
  );
}
