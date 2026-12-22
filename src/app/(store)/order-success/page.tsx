import Link from "next/link";
import { Package, Phone, ArrowRight } from "lucide-react";
import { ProductImage } from "@/components/product-image";
import { getOrder } from "@/lib/data";
import { formatINR } from "@/lib/format";
import { Reveal } from "@/components/reveal";
import { SITE } from "@/lib/site-config";
import { PaymentPoller } from "@/components/payment-poller";

export const dynamic = "force-dynamic";

export default async function OrderSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const params = await searchParams;
  const order = params.id ? await getOrder(params.id) : null;

  if (!order) {
    return (
      <div className="mx-auto max-w-md px-4 py-28">
        <h1 className="font-display text-3xl leading-tight text-ink">
          Order not found
        </h1>
        <p className="mt-2 text-[14px] text-ink-2">
          We couldn&apos;t find that order — check the link or contact us.
        </p>
        <Link href="/shop" className="btn-primary mt-8">
          See today&rsquo;s list
          <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>
    );
  }

  const isPaid = order.payment_status === "paid";
  const isCancelled = order.status === "cancelled" && !isPaid;
  const heading = isPaid
    ? "Order confirmed"
    : isCancelled
      ? "Order not completed"
      : "Confirming your payment…";
  const sub = isPaid
    ? `Thanks, ${order.customer_name.split(" ")[0]}. We've started arranging your flowers.`
    : isCancelled
      ? "Payment wasn't completed, so this order was released. You can place it again anytime."
      : "This usually takes a few seconds. This page updates by itself.";

  return (
    <div className="mx-auto max-w-xl px-4 py-16 sm:py-20">
      <PaymentPoller active={!isPaid && !isCancelled} />
      <Reveal>
        <div className="rounded-[28px] border-[1.5px] border-line bg-surface">
          <div className="border-b border-line bg-carbon px-8 py-10">
            <h1 className="font-display text-3xl leading-tight text-white">
              {heading}
            </h1>
            <p className="mt-1.5 text-[14px] text-white/60">{sub}</p>
          </div>

          <div className="px-8 py-7">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-medium text-ink">
                <Package className="h-4 w-4 text-accent" aria-hidden />
                {order.order_number}
              </div>
              <span className="text-caption text-ink-3">
                {isPaid ? "Paid" : isCancelled ? "Cancelled" : "Pending"}
              </span>
            </div>

            <div className="mt-6 border-t border-line">
              {order.items.map((item, i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 border-b border-line py-3"
                >
                  <div className="relative h-14 w-12 shrink-0 overflow-hidden bg-surface-2">
                    {item.image_url && (
                      <ProductImage
                        src={item.image_url}
                        alt={item.name}
                        sizes="48px"
                        className="object-cover"
                      />
                    )}
                  </div>
                  <span className="flex-1 text-[14px] text-ink">
                    {item.qty} × {item.name}
                  </span>
                  <span className="text-[14px] font-medium text-ink-2">
                    {formatINR(item.price * item.qty)}
                  </span>
                </div>
              ))}
            </div>

            <div className="hairline my-6" />

            <div className="space-y-2 text-[14px]">
              <div className="flex justify-between text-ink-2">
                <span>Subtotal</span>
                <span>{formatINR(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-ink-2">
                <span>Delivery</span>
                <span>
                  {order.delivery_fee === 0
                    ? "FREE"
                    : formatINR(order.delivery_fee)}
                </span>
              </div>
              <div className="flex justify-between font-display text-lg text-ink">
                <span>Total</span>
                <span>{formatINR(order.total)}</span>
              </div>
            </div>

            <p className="mt-6 flex items-center gap-1.5 text-[12px] text-ink-3">
              <Phone className="h-3.5 w-3.5 text-accent" aria-hidden />
              Need changes? Call {SITE.phoneDisplay} ·{" "}
              <Link
                href="/account"
                className="font-medium text-accent hover:text-accent-strong"
              >
                Track in My Orders
              </Link>
            </p>

            <Link href="/shop" className="btn-primary mt-6 w-full">
              Continue shopping
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        </div>
      </Reveal>
    </div>
  );
}
