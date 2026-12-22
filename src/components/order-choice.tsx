"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { TAKES_ONLINE, TAKES_WHATSAPP } from "@/lib/site-config";
import { supabaseBrowserConfigured } from "@/lib/supabase-browser";
import { WhatsAppOrder } from "@/components/whatsapp-order";
import type { OrderLine } from "@/lib/whatsapp-order";

type Way = "whatsapp" | "online";

const WAYS: Array<{ id: Way; label: string }> = [
  { id: "whatsapp", label: "Order on WhatsApp" },
  { id: "online", label: "Pay online" },
];

/**
 * Paying on the site. The checkout needs the database and the payment
 * account; until they are connected the button is held back and a note says
 * why, so nobody is sent to a page that cannot take their order.
 */
function PayOnline() {
  if (!supabaseBrowserConfigured()) {
    return (
      <div className="mt-6">
        <button type="button" disabled className="btn-primary w-full">
          Checkout
          <ArrowRight className="h-4 w-4" aria-hidden />
        </button>
        <p role="note" className="mt-4 rounded-2xl bg-marigold-soft px-4 py-3 text-caption text-ink">
          Online payment is not connected yet. Follow <code>README.md</code>,
          sections 1 to 4.
        </p>
      </div>
    );
  }
  return (
    <div className="mt-6">
      <Link href="/checkout" className="btn-primary w-full">
        Checkout
        <ArrowRight className="h-4 w-4" aria-hidden />
      </Link>
      <p className="mt-3.5 text-caption text-ink-3">UPI, cards and netbanking</p>
    </div>
  );
}

/**
 * The last step of the cart. With both ways of ordering switched on
 * (ORDER_MODE in site-config.ts) the customer picks one from a two-pill
 * switch, WhatsApp first; with only one switched on there is no switch.
 */
export function OrderChoice({ lines, deliveryFee }: { lines: OrderLine[]; deliveryFee: number }) {
  const [way, setWay] = useState<Way>(TAKES_WHATSAPP ? "whatsapp" : "online");
  const labelId = useId();
  const both = TAKES_WHATSAPP && TAKES_ONLINE;

  return (
    <>
      {both && (
        <div className="mt-6">
          <p id={labelId} className="label">
            How would you like to order?
          </p>
          <div
            role="group"
            aria-labelledby={labelId}
            className="grid grid-cols-2 gap-1 rounded-full border-[1.5px] border-ink bg-surface p-1"
          >
            {WAYS.map((w) => (
              <button
                key={w.id}
                type="button"
                aria-pressed={way === w.id}
                onClick={() => setWay(w.id)}
                className={`min-h-11 whitespace-nowrap rounded-full px-2 text-[13.5px] font-semibold transition-colors ${
                  way === w.id ? "bg-ink text-jasmine" : "text-ink-2 hover:bg-surface-2 hover:text-ink"
                }`}
              >
                {w.label}
              </button>
            ))}
          </div>
        </div>
      )}
      {way === "whatsapp" ? <WhatsAppOrder lines={lines} deliveryFee={deliveryFee} /> : <PayOnline />}
    </>
  );
}
