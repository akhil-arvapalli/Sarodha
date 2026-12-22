/**
 * One place for every business detail shown on the site.
 * Edit this file — nothing else needs to change.
 *
 * Everything marked PLACEHOLDER is a stand-in until the real details arrive.
 */
export const SITE = {
  name: "Sarodha",
  city: "Bengaluru",
  phoneDisplay: "+91 00000 00000", // PLACEHOLDER
  phoneTel: "+910000000000", // PLACEHOLDER
  whatsapp: "910000000000", // PLACEHOLDER: country code + number, digits only
  email: "hello@example.com", // PLACEHOLDER
  hours: "Mon–Sun, 8 AM–8 PM", // PLACEHOLDER
  studio: "Sarodha Flower Studio, Bengaluru", // PLACEHOLDER: full address
  // Put your REAL profile links here. Leave "" to hide the icon.
  instagram: "",
  facebook: "",
};

/** True while the phone number above is still the stand-in. */
export const CONTACT_IS_PLACEHOLDER = SITE.whatsapp === "910000000000";

/**
 * How an order is placed. Three values:
 *
 *   "both"     — the cart offers both ways below and the customer picks one.
 *   "whatsapp" — the cart is sent to the shop as a WhatsApp message; payment
 *                is arranged in the chat. Needs no database or payment account.
 *   "online"   — the full checkout: Razorpay payment, accounts and stock holds
 *                (needs Supabase and Razorpay set up; see README.md).
 *
 * TO KEEP JUST ONE: change "both" below to "whatsapp" or "online". That is
 * the only edit; the cart, header, footer and FAQs all follow it.
 */
export type OrderMode = "both" | "whatsapp" | "online";
export const ORDER_MODE = "both" as OrderMode;

/** Which ways of ordering a mode switches on. */
export function orderWays(mode: OrderMode): { whatsapp: boolean; online: boolean } {
  return { whatsapp: mode !== "online", online: mode !== "whatsapp" };
}

/** Use these two in pages and components, not ORDER_MODE itself. */
export const TAKES_WHATSAPP = orderWays(ORDER_MODE).whatsapp;
export const TAKES_ONLINE = orderWays(ORDER_MODE).online;

/**
 * Real customer reviews only. While this list is empty the reviews
 * section is hidden automatically. Add entries like:
 *   { quote: "…", name: "Full name", detail: "Anniversary order" }
 */
export type Review = { quote: string; name: string; detail: string };
export const REVIEWS: Review[] = [];

/**
 * Optional proof numbers for the hero. Only fill in numbers that are
 * TRUE. Leave "" to hide a stat.
 */
export const STATS = {
  ordersDelivered: "",
  rating: "",
  reviewCount: "",
};
