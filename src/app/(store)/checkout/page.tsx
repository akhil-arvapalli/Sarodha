"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Lock } from "lucide-react";
import { useCart } from "@/components/cart-provider";
import { useToast } from "@/components/toast-provider";
import { useSession } from "@/hooks/use-session";
import { formatINR, DELIVERY_FEE, FREE_DELIVERY_ABOVE } from "@/lib/format";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

export default function CheckoutPage() {
  const router = useRouter();
  const { lines, subtotal, clear, hydrated } = useCart();
  const { toast } = useToast();
  const { user } = useSession();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    pincode: "",
    notes: "",
  });
  const scriptLoaded = useRef(false);
  const prefilled = useRef(false);

  // prefill from logged-in customer — deferred to a timer so the state
  // update happens in response to an external event, not synchronously
  useEffect(() => {
    if (!user || prefilled.current) return;
    prefilled.current = true;
    const t = window.setTimeout(() => {
      setForm((f) => ({
        ...f,
        name: f.name || (user.user_metadata?.full_name as string) || "",
        phone:
          f.phone ||
          (user.user_metadata?.phone as string) ||
          (user.email ?? "").replace("@phone.sarodha.in", ""),
        email: f.email || (user.email?.includes("@phone.") ? "" : user.email) || "",
      }));
    }, 0);
    return () => window.clearTimeout(t);
  }, [user]);

  const deliveryFee =
    lines.length === 0 || subtotal >= FREE_DELIVERY_ABOVE ? 0 : DELIVERY_FEE;
  const total = subtotal + deliveryFee;

  useEffect(() => {
    // wait until the saved cart has loaded, or a page refresh would bounce
    // the customer back to the cart
    if (hydrated && lines.length === 0 && !submitting) {
      router.replace("/cart");
    }
  }, [hydrated, lines.length, submitting, router]);

  useEffect(() => {
    if (scriptLoaded.current) return;
    scriptLoaded.current = true;
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);
  }, []);

  const set =
    (key: keyof typeof form) =>
    (
      e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) =>
      setForm((f) => ({ ...f, [key]: e.target.value }));

  const validate = (): string | null => {
    if (!form.name.trim()) return "Enter your name";
    if (!/^\d{10}$/.test(form.phone.replace(/\D/g, "")))
      return "Enter a valid 10-digit phone number";
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email))
      return "Enter a valid email";
    if (!form.address.trim()) return "Enter your delivery address";
    if (!form.city.trim()) return "Enter your city";
    if (!/^\d{6}$/.test(form.pincode)) return "Enter a valid 6-digit pincode";
    return null;
  };

  const startPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    const problem = validate();
    if (problem) {
      toast(problem, "error");
      return;
    }

    setSubmitting(true);
    let orderId: string | null = null;
    let paid = false;

    const releaseHold = () => {
      if (!orderId || paid) return;
      // fire-and-forget: frees the reserved stock right away
      fetch("/api/cancel-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId }),
        keepalive: true,
      }).catch(() => {});
    };

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: form,
          items: lines.map((l) => ({ product_id: l.product_id, qty: l.qty })),
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) {
        throw new Error(data?.error ?? "Could not start checkout. Please try again.");
      }
      orderId = data.orderId as string;
      const { razorpayOrder, keyId, orderNumber } = data as {
        razorpayOrder: { id: string; amount: number };
        keyId: string;
        orderNumber: string;
      };

      const Razorpay = window.Razorpay;
      if (!Razorpay) {
        releaseHold();
        toast("Payment gateway is still loading. Please try again.", "error");
        setSubmitting(false);
        return;
      }

      const goToSuccess = () => router.push(`/order-success?id=${orderId}`);

      const rzp = new Razorpay({
        key: keyId,
        amount: razorpayOrder.amount,
        currency: "INR",
        name: "Sarodha",
        description: `Order ${orderNumber}`,
        order_id: razorpayOrder.id,
        prefill: {
          name: form.name,
          contact: form.phone,
          email: form.email || undefined,
        },
        theme: { color: "#d81e5b" },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          paid = true; // money moved: never release this order's stock
          try {
            const verifyRes = await fetch("/api/verify-payment", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                orderId,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                signature: response.razorpay_signature,
              }),
            });
            if (!verifyRes.ok) throw new Error("Verification failed");
          } catch {
            // Payment succeeded at Razorpay; the webhook will confirm the
            // order. The success page keeps checking for a short while.
            toast("Payment received. Confirming your order…");
          }
          clear();
          goToSuccess();
        },
        modal: {
          ondismiss: () => {
            if (paid) return;
            releaseHold();
            toast("Payment cancelled. You can try again from your cart.", "error");
            setSubmitting(false);
          },
        },
      });
      rzp.open();
    } catch (err) {
      releaseHold();
      toast(err instanceof Error ? err.message : "Something went wrong", "error");
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <h1 className="font-display text-[2.5rem] leading-tight text-ink">
        Checkout
      </h1>

      <form onSubmit={startPayment} className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="rounded-[28px] border-[1.5px] border-line bg-surface p-7">
          <h2 className="font-product text-lg text-ink">Delivery details</h2>
          <div className="mt-7 grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="label" htmlFor="name">
                Full Name
              </label>
              <input
                id="name"
                className="field"
                value={form.name}
                onChange={set("name")}
                required
              />
            </div>
            <div>
              <label className="label" htmlFor="phone">
                Phone (10 digits)
              </label>
              <input
                id="phone"
                className="field"
                type="tel"
                inputMode="numeric"
                value={form.phone}
                onChange={set("phone")}
                required
              />
            </div>
            <div>
              <label className="label" htmlFor="email">
                Email (optional)
              </label>
              <input
                id="email"
                className="field"
                type="email"
                value={form.email}
                onChange={set("email")}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="address">
                Delivery Address
              </label>
              <textarea
                id="address"
                className="field"
                rows={3}
                value={form.address}
                onChange={set("address")}
                required
              />
            </div>
            <div>
              <label className="label" htmlFor="city">
                City
              </label>
              <input
                id="city"
                className="field"
                value={form.city}
                onChange={set("city")}
                required
              />
            </div>
            <div>
              <label className="label" htmlFor="pincode">
                Pincode
              </label>
              <input
                id="pincode"
                className="field"
                inputMode="numeric"
                maxLength={6}
                value={form.pincode}
                onChange={set("pincode")}
                required
              />
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="notes">
                Message on card / delivery notes (optional)
              </label>
              <textarea
                id="notes"
                className="field"
                rows={2}
                value={form.notes}
                onChange={set("notes")}
              />
            </div>
          </div>
        </div>

        <aside className="h-fit rounded-[28px] border-[1.5px] border-line bg-surface lg:sticky lg:top-28">
          <div className="border-b border-line px-6 py-4">
            <h2 className="font-product text-lg text-ink">Your order</h2>
          </div>
          <div className="px-6 py-5">
            <ul className="space-y-2.5 text-sm text-ink-2">
              {lines.map((l) => (
                <li
                  key={l.product_id}
                  className="flex justify-between gap-3"
                >
                  <span className="truncate">
                    {l.qty} × {l.name}
                  </span>
                  <span className="shrink-0 font-medium text-ink">
                    {formatINR(l.price * l.qty)}
                  </span>
                </li>
              ))}
            </ul>
            <div className="hairline my-5" />
            <div className="space-y-2.5 text-[14px]">
              <div className="flex justify-between text-ink-2">
                <span>Subtotal</span>
                <span>{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between text-ink-2">
                <span>Delivery</span>
                <span>
                  {deliveryFee === 0 ? (
                    <span className="font-semibold text-ok">FREE</span>
                  ) : (
                    formatINR(deliveryFee)
                  )}
                </span>
              </div>
              <div className="flex justify-between font-display text-xl text-ink">
                <span>Total</span>
                <span>{formatINR(total)}</span>
              </div>
            </div>
            <button
              type="submit"
              disabled={submitting || lines.length === 0}
              className="btn-primary mt-6 w-full"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Setting
                  up…
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" aria-hidden /> Pay {formatINR(total)}
                </>
              )}
            </button>
            <p className="mt-3.5 text-caption text-ink-3">
              Secure payment via Razorpay — UPI, cards, netbanking
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}
