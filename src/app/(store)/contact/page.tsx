import { MessageCircle, ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import { SITE, TAKES_ONLINE, TAKES_WHATSAPP } from "@/lib/site-config";
import { ScrollFloat } from "@/components/interactive/ScrollFloat";

export const metadata: Metadata = {
  title: "Get in Touch",
};

const facts = [
  {
    label: "Call and WhatsApp",
    value: SITE.phoneDisplay,
    sub: "Orders, delivery updates, decoration queries",
    href: `tel:${SITE.phoneTel}`,
  },
  {
    label: "Email",
    value: SITE.email,
    sub: "We reply within one working day",
    href: `mailto:${SITE.email}`,
  },
  {
    label: "Hours",
    value: "Monday to Sunday",
    sub: "8:00 AM to 8:00 PM",
  },
  {
    label: "Studio",
    value: "Sarodha Flower Studio",
    sub: "Bengaluru, Karnataka",
  },
];

// Two of the answers depend on which ways of ordering are switched on
// (ORDER_MODE in site-config.ts), so each is written out for all three.
const BOTH = TAKES_WHATSAPP && TAKES_ONLINE;

const TRACKING = BOTH
  ? "If you paid on the site, sign in with your phone number and open My Orders for live status. If you ordered on WhatsApp, we message you in the same chat when the bouquet is tied and again when it leaves."
  : TAKES_ONLINE
    ? "Sign in with your phone number and open My Orders for live status, from being arranged to out for delivery."
    : "We message you on WhatsApp, in the same chat you ordered from, when the bouquet is tied and again when it leaves.";

const PAYMENTS = BOTH
  ? "On the site: UPI (GPay, PhonePe, Paytm), credit/debit cards and netbanking, all through Razorpay. On WhatsApp: we share the payment details when we confirm your order."
  : TAKES_ONLINE
    ? "All major methods via Razorpay: UPI (GPay, PhonePe, Paytm), credit/debit cards and netbanking."
    : "We share the payment details on WhatsApp when we confirm your order.";

const faqs = [
  {
    q: "How do I track my order?",
    a: TRACKING,
  },
  {
    q: "Can I get same-day delivery?",
    a: "Yes — order by 2 PM and we deliver the same day within the city. Stock shown on the site is live and accurate.",
  },
  {
    q: "What payments do you accept?",
    a: PAYMENTS,
  },
];

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 md:py-18">
      <ScrollFloat className="block">
        <h1 className="text-title font-display leading-tight text-ink">
          Get in touch
        </h1>
      </ScrollFloat>

      {/* four facts as a plain hairline table — no icon boxes, no cards */}
      <dl className="mt-12 border-t border-line">
        {facts.map((f) => (
          <div
            key={f.label}
            className="grid gap-x-8 gap-y-1 border-b border-line py-5 sm:grid-cols-[10rem_1fr] sm:items-baseline"
          >
            <dt className="text-caption text-ink-3">{f.label}</dt>
            <dd>
              {f.href ? (
                <a
                  href={f.href}
                  className="font-product text-[17px] text-ink transition-colors hover:text-accent"
                >
                  {f.value}
                </a>
              ) : (
                <span className="font-product text-[17px] text-ink">
                  {f.value}
                </span>
              )}
              <p className="mt-1 text-[13px] text-ink-3">{f.sub}</p>
            </dd>
          </div>
        ))}
      </dl>

      <section className="mt-16">
        <h2 className="font-display text-subtitle text-ink">FAQs</h2>
        <div className="mt-6 border-t border-line">
          {faqs.map((f) => (
            <div key={f.q} className="border-b border-line py-5">
              <h3 className="font-medium text-ink">{f.q}</h3>
              <p className="mt-1.5 max-w-2xl text-[14px] leading-relaxed text-ink-2">
                {f.a}
              </p>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-10">
        <a
          href={`https://wa.me/${SITE.whatsapp}`}
          target="_blank"
          rel="noreferrer"
          className="btn-secondary"
        >
          <MessageCircle className="h-4 w-4" aria-hidden />
          Chat on WhatsApp
          <ArrowRight className="h-4 w-4" aria-hidden />
        </a>
      </div>

      <p className="mt-10 text-[12px] text-ink-3">
        Same-day delivery on orders placed before 2 PM
      </p>
    </div>
  );
}
