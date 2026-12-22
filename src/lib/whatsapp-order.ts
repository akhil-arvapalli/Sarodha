// Same output as formatINR in ./format. Kept local so this file has no
// imports and the unit tests can load it directly.
const formatINR = (paise: number): string =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(paise / 100);

export type OrderLine = { name: string; qty: number; price: number };
export type OrderDetails = { name?: string; address?: string; when?: string; note?: string };

/** The message a customer sends the shop: what they want and where it goes. */
export function buildOrderMessage(
  shop: string,
  lines: OrderLine[],
  deliveryFee: number,
  details: OrderDetails = {},
): string {
  const subtotal = lines.reduce((sum, l) => sum + l.price * l.qty, 0);
  const out = [`Hello ${shop}, I would like to order:`, ""];
  for (const l of lines) out.push(`• ${l.qty} × ${l.name} — ${formatINR(l.price * l.qty)}`);
  out.push(
    "",
    `Subtotal: ${formatINR(subtotal)}`,
    `Delivery: ${deliveryFee === 0 ? "Free" : formatINR(deliveryFee)}`,
    `Total: ${formatINR(subtotal + deliveryFee)}`,
  );
  const extra: Array<[string, string | undefined]> = [
    ["Name", details.name],
    ["Deliver to", details.address],
    ["When", details.when],
    ["Card message", details.note],
  ];
  const filled = extra.filter(([, v]) => v && v.trim());
  if (filled.length) {
    out.push("");
    for (const [label, value] of filled) out.push(`${label}: ${value!.trim()}`);
  }
  return out.join("\n");
}

/** A link that opens WhatsApp with the message ready to send. */
export function whatsappUrl(number: string, text: string): string {
  return `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
}
