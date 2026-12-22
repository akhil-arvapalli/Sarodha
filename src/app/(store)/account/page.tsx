import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Package,
  Phone,
  Truck,
  PackageCheck,
  Loader2,
  XCircle,
  Flower2,
  ArrowRight,
  ShoppingBag,
  CircleDollarSign,
} from "lucide-react";
import { createServerSupabase } from "@/lib/admin-auth";
import { ProductImage } from "@/components/product-image";
import { getOrdersForUser } from "@/lib/orders-server";
import { formatINR } from "@/lib/format";
import { formatPhone, getAccountPhone, getLoginPhone } from "@/lib/phone";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "My Account",
  robots: { index: false },
};

const statusConfig: Record<
  string,
  { label: string; icon: typeof Truck; classes: string }
> = {
  pending: {
    label: "Pending payment",
    icon: Loader2,
    classes: "bg-amber-50 text-amber-700 border-amber-200",
  },
  paid: {
    label: "Paid",
    icon: CircleDollarSign,
    classes: "bg-accent-soft text-accent border-accent-line",
  },
  processing: {
    label: "Being arranged",
    icon: Flower2,
    classes: "bg-accent-soft text-accent border-accent-line",
  },
  shipped: {
    label: "Out for delivery",
    icon: Truck,
    classes: "bg-indigo-50 text-indigo-700 border-indigo-200",
  },
  delivered: {
    label: "Delivered",
    icon: PackageCheck,
    classes: "bg-ok-soft text-ok border-green-200",
  },
  cancelled: {
    label: "Cancelled",
    icon: XCircle,
    classes: "bg-rose-50 text-rose-700 border-rose-200",
  },
};

export default async function AccountPage() {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/account");
  }

  const phone = getAccountPhone(user);
  const name =
    (user.user_metadata?.full_name as string) ||
    user.email?.split("@")[0] ||
    "Customer";
  const orders = await getOrdersForUser(user.id, getLoginPhone(user));

  const totalSpent = orders
    .filter((o) => o.payment_status === "paid")
    .reduce((s, o) => s + o.total, 0);
  const activeOrders = orders.filter(
    (o) => !["delivered", "cancelled"].includes(o.status)
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      {/* header block — one dark surface on the page */}
      <div className="rounded-[28px] bg-carbon p-8 sm:p-10">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-accent font-display text-2xl text-white">
              {name.charAt(0).toUpperCase()}
            </span>
            <div>
              <p className="text-caption text-white/40">My account</p>
              <h1 className="mt-1 font-display text-3xl text-white">
                {name.split(" ")[0]}
              </h1>
              {phone && (
                <p className="mt-1 flex items-center gap-1.5 text-[13px] text-white/50">
                  <Phone className="h-3.5 w-3.5 text-accent" aria-hidden />
                  {formatPhone(phone)}
                </p>
              )}
            </div>
          </div>
          <dl className="flex gap-6">
            <div>
              <dt className="text-caption text-white/40">Orders</dt>
              <dd className="mt-1 font-display text-2xl text-white">
                {orders.length}
              </dd>
            </div>
            <div>
              <dt className="text-caption text-white/40">Spent</dt>
              <dd className="mt-1 font-display text-2xl text-white">
                {formatINR(totalSpent)}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {/* active order callout */}
      {activeOrders.length > 0 && (
        <div className="mt-6 rounded-[28px] border-[1.5px] border-line bg-surface px-5 py-4">
          <p className="text-[14px] font-medium text-ink">
            {activeOrders.length} order
            {activeOrders.length > 1 ? "s" : ""} on the way
          </p>
          <p className="mt-0.5 text-[13px] text-ink-2">
            Latest: {activeOrders[0].order_number} ·{" "}
            {statusConfig[activeOrders[0].status]?.label ??
              activeOrders[0].status}
          </p>
        </div>
      )}

      {/* orders */}
      <div className="mt-10">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="font-display text-2xl text-ink">Order history</h2>
            <div className="hairline mt-3 w-32" />
          </div>
          <Link href="/shop" className="btn-secondary">
            <ShoppingBag className="h-4 w-4" aria-hidden /> Order flowers
          </Link>
        </div>

        {orders.length === 0 ? (
          <div className="rounded-[28px] border-[1.5px] border-line bg-surface px-6 py-16">
            <h3 className="font-display text-2xl text-ink">No orders yet</h3>
            <p className="mt-2 max-w-sm text-[14px] leading-relaxed text-ink-2">
              Orders you place while signed in appear here with live
              status. An order placed without signing in is on the link
              from its confirmation page.
            </p>
            <Link href="/shop" className="btn-primary mt-7">
              See today&rsquo;s list
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const status =
                statusConfig[order.status] ?? {
                  label: order.status,
                  icon: Package,
                  classes: "bg-accent-soft text-accent border-accent-line",
                };
              return (
                <div
                  key={order.id}
                  className="card-hover rounded-[28px] border-[1.5px] border-line bg-surface"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-6 py-4">
                    <div className="flex items-center gap-3">
                      <status.icon
                        className={`h-4 w-4 text-ink-3 ${order.status === "pending" ? "animate-spin" : ""}`}
                        aria-hidden
                      />
                      <div>
                        <p className="font-product text-[15px] text-ink">
                          {order.order_number}
                        </p>
                        <p className="text-[12px] text-ink-3">
                          {new Date(order.created_at).toLocaleDateString(
                            "en-IN",
                            {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            }
                          )}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-caption text-ink-3">
                        {status.label}
                      </span>
                      <span className="font-product text-lg text-ink">
                        {formatINR(order.total)}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 px-6 py-5">
                    <div className="flex -space-x-3">
                      {order.items.slice(0, 4).map((item, i) => (
                        <div
                          key={i}
                          className="relative h-14 w-12 overflow-hidden border-2 border-surface bg-surface-2"
                          style={{ zIndex: 4 - i }}
                        >
                          {item.image_url && (
                            <ProductImage
                              src={item.image_url}
                              alt={item.name}
                              sizes="48px"
                              className="object-cover"
                            />
                          )}
                        </div>
                      ))}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[14px] font-medium text-ink">
                        {order.items
                          .map((i) => `${i.qty} × ${i.name}`)
                          .join(", ")}
                      </p>
                      <p className="mt-1 text-[12px] text-ink-3">
                        {order.city} · {order.pincode}
                      </p>
                    </div>
                    <span className="text-caption text-ink-3">
                      {order.payment_status === "paid" ? "Paid" : "Unpaid"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
