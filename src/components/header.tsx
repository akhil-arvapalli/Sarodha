"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  ShoppingBag,
  Menu,
  X,
  UserCircle2,
  Package,
  LogOut,
  LayoutDashboard,
  ChevronDown,
} from "lucide-react";
import { useCart } from "@/components/cart-provider";
import { useSession } from "@/hooks/use-session";
import { StaggeredMenu } from "@/components/interactive/StaggeredMenu";
import { getSupabaseBrowserClient } from "@/lib/supabase-browser";
import { CART_ADD_EVENT } from "@/lib/fly-to-cart";
import { SarodhaMark } from "@/components/brand/mark";
import { SoundToggle } from "@/components/sound-toggle";
import { TAKES_ONLINE } from "@/lib/site-config";

const links = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/decorations", label: "Decorations" },
  { href: "/contact", label: "Contact" },
] as const;

const navItems = links.map((l) => ({ label: l.label, href: l.href }));

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { count } = useCart();
  const { user } = useSession();
  const [open, setOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);

  const closeMenus = () => {
    setOpen(false);
    setAccountOpen(false);
  };

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (
        accountRef.current &&
        !accountRef.current.contains(e.target as Node)
      ) {
        setAccountOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  // close the menus when the route changes
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    if (open || accountOpen) {
      setOpen(false);
      setAccountOpen(false);
    }
  }

  const signOut = async () => {
    const supabase = getSupabaseBrowserClient();
    if (supabase) await supabase.auth.signOut();
    setAccountOpen(false);
    router.push("/");
    router.refresh();
  };

  // The bar tucks away while the page scrolls down and returns on the way up,
  // so the story and the product photos get the whole screen.
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - lastY) < 6) return;
      setHidden(y > lastY && y > 140);
      lastY = y;
    };
    // something was added to the cart: come back so the cart is on screen
    const onCartAdd = () => setHidden(false);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener(CART_ADD_EVENT, onCartAdd);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener(CART_ADD_EVENT, onCartAdd);
    };
  }, []);
  const tucked = hidden && !open && !accountOpen;

  // Sticky bars below the header (the shop's filter bar) read this to know
  // whether to leave room for it.
  useEffect(() => {
    document.documentElement.dataset.header = tucked ? "tucked" : "shown";
  }, [tucked]);

  // The Admin link asks the database (the same is_admin() the server and the
  // row-level-security rules use). Customers sign in with a phone-based
  // address, so they are skipped without a request.
  const [adminId, setAdminId] = useState<string | null>(null);
  const userId = user?.id;
  const maybeAdmin = !!user?.email && !user.email.endsWith("@phone.sarodha.in");
  useEffect(() => {
    if (!userId || !maybeAdmin) return;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    let live = true;
    supabase.rpc("is_admin").then(({ data }) => {
      if (live && data === true) setAdminId(userId);
    });
    return () => {
      live = false;
    };
  }, [userId, maybeAdmin]);
  const isAdmin = !!userId && adminId === userId;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 px-3 pt-3 transition-transform duration-500 ease-[var(--ease-petal)] sm:px-5 ${
        tucked ? "-translate-y-[130%]" : "translate-y-0"
      }`}
    >
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 rounded-full border-[1.5px] border-ink bg-jasmine pl-5 pr-2 shadow-[0_4px_0_0_var(--color-ink)]">
        <Link
          href="/"
          onClick={closeMenus}
          className="flex items-center gap-2"
          aria-label="Sarodha, home"
        >
          <SarodhaMark className="h-8 w-auto" hole="var(--color-jasmine)" />
          <span className="font-wordmark text-[25px] leading-none text-accent">
            Sarodha
          </span>
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-1 md:flex">
          {links.map((l) => {
            const active = pathname === l.href;
            return (
              <Link
                key={l.href}
                href={l.href}
                onClick={closeMenus}
                aria-current={active ? "page" : undefined}
                className={`rounded-full px-4 py-1.5 text-[14.5px] font-semibold transition-colors ${
                  active
                    ? "bg-ink text-jasmine"
                    : "text-ink-2 hover:bg-surface-2 hover:text-ink"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5">
          <SoundToggle className="hidden h-10 w-10 items-center justify-center rounded-full text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink sm:flex" />
          {/* account: only when orders can be paid for on the site itself */}
          {TAKES_ONLINE && (
          <div className="relative" ref={accountRef}>
            <button
              onClick={() => setAccountOpen((v) => !v)}
              className="flex h-11 items-center gap-1.5 rounded-full px-2.5 text-[14px] text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink"
              aria-label="Account"
              aria-expanded={accountOpen}
            >
              {user ? (
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ink text-[12px] font-medium text-paper">
                  {(user.email ?? user.phone ?? "A").charAt(0).toUpperCase()}
                </span>
              ) : (
                <UserCircle2 className="h-5 w-5" />
              )}
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-200 ${accountOpen ? "rotate-180" : ""}`}
              />
            </button>

            {accountOpen && (
              <div className="animate-pop-in absolute right-0 top-14 w-64 overflow-hidden rounded-3xl border-[1.5px] border-ink bg-jasmine shadow-[0_4px_0_0_var(--color-ink)]">
                {user ? (
                  <>
                    <div className="border-b border-line px-4 py-3">
                      <p className="text-caption text-ink-3">Signed in</p>
                      <p className="mt-0.5 truncate text-[14px] font-medium text-ink">
                        {user.email?.replace("@phone.sarodha.in", "") ??
                          user.phone ??
                          "Customer"}
                      </p>
                    </div>
                    <div className="p-1.5">
                      <Link
                        href="/account"
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-2.5 rounded-full px-3 py-2 text-[14px] font-medium text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink"
                      >
                        <Package className="h-4 w-4" aria-hidden /> My Orders
                      </Link>
                      {isAdmin && (
                        <Link
                          href="/admin"
                          onClick={() => setAccountOpen(false)}
                          className="flex items-center gap-2.5 rounded-full px-3 py-2 text-[14px] font-medium text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink"
                        >
                          <LayoutDashboard className="h-4 w-4" aria-hidden /> Admin
                        </Link>
                      )}
                      <button
                        onClick={signOut}
                        className="flex w-full items-center gap-2.5 rounded-full px-3 py-2 text-left text-[14px] font-medium text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink"
                      >
                        <LogOut className="h-4 w-4" aria-hidden /> Sign out
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="p-4">
                    <p className="text-[13px] leading-relaxed text-ink-2">
                      Sign in to track orders and check out faster.
                    </p>
                    <Link
                      href="/login"
                      onClick={() => setAccountOpen(false)}
                      className="btn-primary mt-4 w-full"
                    >
                      Log in
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>
          )}

          {/* cart */}
          <Link
            href="/cart"
            data-cart-pill
            onClick={closeMenus}
            className="flex h-10 items-center gap-2 rounded-full bg-marigold px-4 text-[14px] font-bold text-ink transition-transform duration-200 ease-[var(--ease-petal)] hover:scale-[1.06] active:scale-95"
            aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`}
          >
            <ShoppingBag className="h-5 w-5" aria-hidden />
            <span key={count} className="animate-pop-in tabular-nums">{count}</span>
          </Link>

          <button
            className="flex h-10 w-10 items-center justify-center rounded-full text-ink hover:bg-surface-2 md:hidden"
            onClick={() => setOpen(!open)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-nav"
          >
            {open ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
          </button>
        </div>
      </div>

      {open && (
        <div className="mx-auto mt-2 max-w-6xl overflow-hidden rounded-3xl border-[1.5px] border-ink bg-jasmine shadow-[0_4px_0_0_var(--color-ink)] md:hidden">
          <StaggeredMenu
            items={navItems}
            open={open}
            onClose={() => setOpen(false)}
            className="!border-t-0 !bg-transparent !px-5"
          />
        </div>
      )}
    </header>
  );
}
