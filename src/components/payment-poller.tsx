"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** While a just-paid order is still being confirmed (webhook lag), re-check
 *  the server every few seconds, then stop. */
export function PaymentPoller({ active }: { active: boolean }) {
  const router = useRouter();
  useEffect(() => {
    if (!active) return;
    let n = 0;
    const t = setInterval(() => {
      n += 1;
      router.refresh();
      if (n >= 12) clearInterval(t);
    }, 4000);
    return () => clearInterval(t);
  }, [active, router]);
  return null;
}
