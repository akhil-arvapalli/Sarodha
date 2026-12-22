"use client";

import { useState } from "react";
import { MessageCircle } from "lucide-react";
import { CONTACT_IS_PLACEHOLDER, SITE } from "@/lib/site-config";
import { buildOrderMessage, whatsappUrl, type OrderLine } from "@/lib/whatsapp-order";
import { pluck } from "@/lib/veena";

/**
 * Places the order by WhatsApp: the cart, the total and the delivery details
 * are written out as one message, and WhatsApp opens with it ready to send.
 * Nothing is sent until the customer presses send in WhatsApp itself.
 */
export function WhatsAppOrder({ lines, deliveryFee }: { lines: OrderLine[]; deliveryFee: number }) {
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [when, setWhen] = useState("");
  const [note, setNote] = useState("");

  const href = whatsappUrl(SITE.whatsapp, buildOrderMessage(SITE.name, lines, deliveryFee, { name, address, when, note }));

  return (
    <form
      className="mt-6 space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        pluck(5, 0.8);
        window.open(href, "_blank", "noopener,noreferrer");
      }}
    >
      <div>
        <label htmlFor="wa-name" className="label">Your name</label>
        <input id="wa-name" className="field" autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div>
        <label htmlFor="wa-address" className="label">Delivery address</label>
        <textarea id="wa-address" className="field" rows={3} autoComplete="street-address" required value={address} onChange={(e) => setAddress(e.target.value)} />
      </div>
      <div>
        <label htmlFor="wa-when" className="label">When should it arrive? <span className="font-normal text-ink-3">(optional)</span></label>
        <input id="wa-when" className="field" placeholder="Today, after 5 PM" value={when} onChange={(e) => setWhen(e.target.value)} />
      </div>
      <div>
        <label htmlFor="wa-note" className="label">Message for the card <span className="font-normal text-ink-3">(optional)</span></label>
        <input id="wa-note" className="field" maxLength={160} value={note} onChange={(e) => setNote(e.target.value)} />
      </div>
      <button type="submit" className="btn-accent w-full">
        <MessageCircle className="h-4 w-4" aria-hidden />
        Send order on WhatsApp
      </button>
      <p className="text-caption text-ink-3">
        WhatsApp opens with your order written out. We confirm it there and
        share how to pay.
      </p>
      {CONTACT_IS_PLACEHOLDER && (
        <p role="note" className="rounded-2xl bg-marigold-soft px-4 py-3 text-caption text-ink">
          The shop&rsquo;s WhatsApp number is still a placeholder. Set it in{" "}
          <code>src/lib/site-config.ts</code>.
        </p>
      )}
    </form>
  );
}
