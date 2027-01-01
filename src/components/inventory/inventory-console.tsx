"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  Camera,
  Eye,
  EyeOff,
  History,
  ImageOff,
  Loader2,
  Lock,
  LogOut,
  Minus,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import {
  InventoryApiError,
  adjustInventoryStock,
  createInventoryProduct,
  fetchInventoryOverview,
  getInventoryApiBaseUrl,
  loginInventory,
  logoutInventory,
  updateInventoryProduct,
  type InventoryMovement,
  type InventoryProduct,
  type InventoryUser,
  type MovementReason,
} from "@/lib/inventory-api";
import { ANIMATION_KEY_PRESETS, flowerFromKey } from "@/lib/flower-kind";
import { PREVIEW_PRODUCTS } from "@/lib/preview-catalogue";
import { compressImageFile } from "@/lib/image-upload";

type Tab = "stock" | "form" | "log";
type LogFilter = "all" | "online_order" | "store_sale" | "restock";

const REASON_LABEL: Record<MovementReason, string> = {
  online_order: "Online order",
  store_sale: "Store sale",
  restock: "Restock",
  adjustment: "Adjustment",
};

const REASON_BADGE: Record<MovementReason, string> = {
  online_order: "bg-accent-soft text-accent border-accent-line",
  store_sale: "bg-marigold-soft text-ink border-marigold-deep/40",
  restock: "bg-ok-soft text-ok border-ok/30",
  adjustment: "bg-surface-2 text-ink-2 border-line-strong",
};

function slugifyName(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function formatTimestamp(isoOrSqlite: string): string {
  const normalized = isoOrSqlite.includes("T") ? isoOrSqlite : `${isoOrSqlite.replace(" ", "T")}Z`;
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return isoOrSqlite;
  return date.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

const EXISTING_PHOTO_OPTIONS = PREVIEW_PRODUCTS.map((p) => ({
  url: p.image_url,
  label: p.name,
  sku: p.sku,
  slug: p.slug,
}));

function resolveCardThumbnail(product: InventoryProduct): string {
  if (product.image_url?.trim()) return product.image_url.trim();
  const match = EXISTING_PHOTO_OPTIONS.find(
    (opt) =>
      (opt.slug && opt.slug.toLowerCase() === product.slug.toLowerCase()) ||
      (opt.sku && opt.sku.toUpperCase() === product.sku.toUpperCase()),
  );
  return match?.url ?? "";
}

export function InventoryConsole() {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<InventoryUser | null>(null);
  const [enforceStoreIp, setEnforceStoreIp] = useState(false);
  const [ipMatched, setIpMatched] = useState(false);
  const [products, setProducts] = useState<InventoryProduct[]>([]);
  const [movements, setMovements] = useState<InventoryMovement[]>([]);
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Login form state (never pre-fill or hardcode passwords)
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loggingIn, setLoggingIn] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Console UI state
  const [tab, setTab] = useState<Tab>("stock");
  const [search, setSearch] = useState("");
  const [showInactive, setShowInactive] = useState(true);
  const [deductReason, setDeductReason] = useState<"store_sale" | "online_order">("store_sale");
  const [busyProductId, setBusyProductId] = useState<number | null>(null);
  const [logFilter, setLogFilter] = useState<LogFilter>("all");
  const [refreshing, setRefreshing] = useState(false);

  // Add / Edit form state
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formName, setFormName] = useState("");
  const [formSku, setFormSku] = useState("");
  const [formSlug, setFormSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [formStock, setFormStock] = useState("0");
  const [formAnimKey, setFormAnimKey] = useState("rose-red");
  const [formImageUrl, setFormImageUrl] = useState("");
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoNote, setPhotoNote] = useState<string | null>(null);
  const [formActive, setFormActive] = useState(true);
  const [savingForm, setSavingForm] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const apiUrl = getInventoryApiBaseUrl();

  const showNotice = useCallback((message: string) => {
    setNotice(message);
    window.setTimeout(() => {
      setNotice((current) => (current === message ? null : current));
    }, 3200);
  }, []);

  const loadOverview = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    setGlobalError(null);
    try {
      const data = await fetchInventoryOverview(80);
      setProducts(data.products);
      setMovements(data.movements);
      setUser(data.meta.user);
      setEnforceStoreIp(data.meta.enforce_store_ip);
      setIpMatched(data.meta.client_ip_matched);
    } catch (err) {
      if (err instanceof InventoryApiError && err.status === 401) {
        setUser(null);
        setProducts([]);
        setMovements([]);
      } else if (err instanceof InventoryApiError && err.status === 403) {
        setGlobalError(
          "Blocked by store IP guard (403). Connect from the store Wi-Fi or ask an admin to enable remote access.",
        );
      } else {
        setGlobalError(err instanceof Error ? err.message : "Could not reach inventory API.");
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchInventoryOverview(80)
      .then((data) => {
        if (!active) return;
        setProducts(data.products);
        setMovements(data.movements);
        setUser(data.meta.user);
        setEnforceStoreIp(data.meta.enforce_store_ip);
        setIpMatched(data.meta.client_ip_matched);
      })
      .catch((err) => {
        if (!active) return;
        if (err instanceof InventoryApiError && err.status === 401) {
          setUser(null);
          setProducts([]);
          setMovements([]);
        } else if (err instanceof InventoryApiError && err.status === 403) {
          setGlobalError(
            "Blocked by store IP guard (403). Connect from the store Wi-Fi or ask an admin to enable remote access.",
          );
        } else {
          setGlobalError(err instanceof Error ? err.message : "Could not reach inventory API.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoggingIn(true);
    try {
      await loginInventory(username.trim(), password);
      setPassword("");
      await loadOverview(false);
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : "Sign-in failed.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logoutInventory();
    } catch {
      // Clear local UI state even if network hiccups
    }
    setUser(null);
    setProducts([]);
    setMovements([]);
    setGlobalError(null);
  };

  const handleAdjust = async (product: InventoryProduct, delta: number) => {
    setBusyProductId(product.id);
    setGlobalError(null);
    const reason: MovementReason = delta > 0 ? "restock" : deductReason;
    try {
      const updated = await adjustInventoryStock({
        product_id: product.id,
        delta,
        reason,
      });
      setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      showNotice(`${updated.name}: ${delta > 0 ? "+" : ""}${delta} (${REASON_LABEL[reason]})`);
      // Refresh log silently so movement history stays in sync
      const fresh = await fetchInventoryOverview(80);
      setMovements(fresh.movements);
    } catch (err) {
      setGlobalError(err instanceof Error ? err.message : "Stock update failed.");
    } finally {
      setBusyProductId(null);
    }
  };

  const handleToggleActive = async (product: InventoryProduct) => {
    setBusyProductId(product.id);
    setGlobalError(null);
    const nextActive: 0 | 1 = product.is_active === 1 ? 0 : 1;
    try {
      const updated = await updateInventoryProduct(product.id, { is_active: nextActive });
      setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      showNotice(
        nextActive === 1 ? `${updated.name} is live again` : `${updated.name} hidden (history kept)`,
      );
    } catch (err) {
      setGlobalError(err instanceof Error ? err.message : "Could not update visibility.");
    } finally {
      setBusyProductId(null);
    }
  };

  const startCreate = () => {
    setEditingId(null);
    setFormName("");
    setFormSku("");
    setFormSlug("");
    setSlugTouched(false);
    setFormStock("0");
    setFormAnimKey("rose-red");
    setFormImageUrl("");
    setPhotoNote(null);
    setFormActive(true);
    setFormError(null);
    setTab("form");
  };

  const startEdit = (product: InventoryProduct) => {
    setEditingId(product.id);
    setFormName(product.name);
    setFormSku(product.sku);
    setFormSlug(product.slug);
    setSlugTouched(true);
    setFormStock(String(product.stock));
    setFormAnimKey(product.animation_key);
    setFormImageUrl(product.image_url ?? "");
    setPhotoNote(null);
    setFormActive(product.is_active === 1);
    setFormError(null);
    setTab("form");
  };

  const handlePhotoUpload = async (file: File | undefined) => {
    if (!file) return;
    setFormError(null);
    setPhotoNote(null);
    setPhotoBusy(true);
    try {
      const compressed = await compressImageFile(file);
      setFormImageUrl(compressed.dataUrl);
      const format = compressed.mimeType === "image/webp" ? "WebP" : "JPEG";
      setPhotoNote(`Compressed to ~${compressed.sizeKb} KB (${format})`);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Could not process photo.");
    } finally {
      setPhotoBusy(false);
    }
  };

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSavingForm(true);

    const payloadBase = {
      name: formName.trim(),
      sku: formSku.trim().toUpperCase(),
      slug: (formSlug.trim() || slugifyName(formName)).toLowerCase(),
      animation_key: formAnimKey.trim().toLowerCase(),
      image_url: formImageUrl.trim() ? formImageUrl.trim() : null,
      is_active: (formActive ? 1 : 0) as 0 | 1,
    };

    try {
      if (editingId === null) {
        const parsedStock = Number(formStock);
        if (!Number.isInteger(parsedStock) || parsedStock < 0) {
          setFormError("Initial stock must be a whole number (0 or higher).");
          setSavingForm(false);
          return;
        }
        await createInventoryProduct({ ...payloadBase, stock: parsedStock });
        showNotice(`Added ${payloadBase.name}`);
      } else {
        await updateInventoryProduct(editingId, payloadBase);
        showNotice(`Updated ${payloadBase.name}`);
      }
      await loadOverview(false);
      setTab("stock");
      setEditingId(null);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Could not save product.");
    } finally {
      setSavingForm(false);
    }
  };

  const summary = useMemo(() => {
    const active = products.filter((p) => p.is_active === 1);
    return {
      activeCount: active.length,
      lowCount: active.filter((p) => p.stock > 0 && p.stock <= 5).length,
      outCount: active.filter((p) => p.stock === 0).length,
      totalUnits: active.reduce((sum, p) => sum + p.stock, 0),
    };
  }, [products]);

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return products.filter((p) => {
      if (!showInactive && p.is_active !== 1) return false;
      if (!query) return true;
      return (
        p.name.toLowerCase().includes(query) ||
        p.sku.toLowerCase().includes(query) ||
        p.animation_key.toLowerCase().includes(query)
      );
    });
  }, [products, search, showInactive]);

  const filteredMovements = useMemo(() => {
    if (logFilter === "all") return movements;
    return movements.filter((m) => m.reason === logFilter);
  }, [movements, logFilter]);

  if (loading) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-paper p-6 text-ink">
        <div className="flex items-center gap-3 rounded-full border-[1.5px] border-ink bg-jasmine px-5 py-3 shadow-[0_4px_0_0_var(--color-ink)]">
          <Loader2 className="h-5 w-5 animate-spin text-accent" aria-hidden />
          <span className="font-semibold">Loading Sarodha bench…</span>
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center bg-paper px-4 py-10 text-ink">
        <div className="w-full max-w-md rounded-[32px] border-[1.5px] border-ink bg-jasmine p-6 shadow-[0_6px_0_0_var(--color-ink)] sm:p-8">
          <div className="mb-6 flex items-center justify-between gap-3">
            <div>
              <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-accent">
                Single-store demo
              </p>
              <h1 className="font-display mt-1 text-[2rem] leading-none text-ink">
                Sarodha Inventory
              </h1>
            </div>
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-[1.5px] border-ink bg-marigold text-ink">
              <Lock className="h-5 w-5" aria-hidden />
            </span>
          </div>

          <p className="mb-6 text-[15px] leading-snug text-ink-2">
            Sign in with your team account to adjust bouquet counts, update flower cursor keys, and
            inspect stock movements.
          </p>

          {!apiUrl && (
            <div className="mb-5 rounded-2xl border-[1.5px] border-accent bg-accent-soft p-3.5 text-[14px] text-accent-strong">
              Set <code>NEXT_PUBLIC_INVENTORY_API_URL</code> to your deployed Cloudflare Worker URL
              to connect this page.
            </div>
          )}

          {(loginError || globalError) && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-2xl border-[1.5px] border-accent bg-accent-soft p-3.5 text-[14px] font-medium text-accent-strong"
            >
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              <span>{loginError ?? globalError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="inv-username" className="mb-1.5 block text-[14px] font-bold text-ink">
                Username or email
              </label>
              <input
                id="inv-username"
                name="username"
                type="text"
                autoComplete="username"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="sarodha_team"
                className="min-h-[50px] w-full rounded-2xl border-[1.5px] border-ink bg-surface px-4 text-[16px] text-ink outline-none placeholder:text-ink-3 focus:border-accent focus:ring-2 focus:ring-accent/25"
              />
            </div>

            <div>
              <label htmlFor="inv-password" className="mb-1.5 block text-[14px] font-bold text-ink">
                Password
              </label>
              <div className="relative">
                <input
                  id="inv-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="min-h-[50px] w-full rounded-2xl border-[1.5px] border-ink bg-surface px-4 pr-12 text-[16px] text-ink outline-none focus:border-accent focus:ring-2 focus:ring-accent/25"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-xl text-ink-2 hover:bg-surface-2"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loggingIn || !apiUrl}
              className="mt-2 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full border-[1.5px] border-ink bg-accent px-6 text-[16px] font-bold text-white shadow-[0_4px_0_0_var(--color-ink)] transition-transform active:translate-y-0.5 active:shadow-[0_1px_0_0_var(--color-ink)] disabled:opacity-60"
            >
              {loggingIn && <Loader2 className="h-5 w-5 animate-spin" aria-hidden />}
              {loggingIn ? "Signing in…" : "Open inventory"}
            </button>
          </form>

          <div className="mt-6 flex items-center justify-between border-t border-line pt-4 text-[13px] text-ink-3">
            <Link href="/shop" className="inline-flex items-center gap-1.5 font-semibold hover:text-accent">
              <ArrowLeft className="h-4 w-4" aria-hidden />
              Back to shop
            </Link>
            <span className="truncate max-w-[55%]" title={apiUrl}>
              {apiUrl ? "API linked" : "API unconfigured"}
            </span>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-dvh bg-paper pb-16 text-ink">
      {/* Top bar */}
      <header className="sticky top-0 z-30 border-b-[1.5px] border-ink bg-jasmine/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:px-6">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="font-display truncate text-[1.45rem] leading-none text-ink sm:text-[1.75rem]">
                Sarodha Bench
              </h1>
              <span
                className={`hidden items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold sm:inline-flex ${
                  enforceStoreIp
                    ? ipMatched
                      ? "border-ok/40 bg-ok-soft text-ok"
                      : "border-marigold-deep/40 bg-marigold-soft text-ink"
                    : "border-line-strong bg-surface-2 text-ink-2"
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
                {enforceStoreIp ? (ipMatched ? "Store IP ok" : "Remote allow") : "Demo mode"}
              </span>
            </div>
            <p className="mt-0.5 truncate text-[12px] text-ink-3">
              Signed in as <strong className="text-ink-2">{user.email}</strong>
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => void loadOverview(true)}
              disabled={refreshing}
              aria-label="Refresh inventory"
              className="flex h-11 w-11 items-center justify-center rounded-full border-[1.5px] border-ink bg-surface text-ink shadow-[0_2px_0_0_var(--color-ink)] active:translate-y-0.5 active:shadow-none"
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} aria-hidden />
            </button>
            <Link
              href="/shop"
              className="hidden min-h-11 items-center rounded-full border-[1.5px] border-ink bg-surface px-4 text-[14px] font-bold text-ink shadow-[0_2px_0_0_var(--color-ink)] sm:inline-flex"
            >
              Shop
            </Link>
            <button
              type="button"
              onClick={() => void handleLogout()}
              aria-label="Sign out"
              className="flex h-11 items-center gap-1.5 rounded-full border-[1.5px] border-ink bg-ink px-3.5 text-[14px] font-bold text-jasmine shadow-[0_2px_0_0_var(--color-accent)] active:translate-y-0.5 active:shadow-none"
            >
              <LogOut className="h-4 w-4" aria-hidden />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 pt-5 sm:px-6">
        {/* Feedback banners */}
        {notice && (
          <div
            role="status"
            className="mb-4 rounded-2xl border-[1.5px] border-ok bg-ok-soft px-4 py-3 text-[14px] font-semibold text-ok"
          >
            {notice}
          </div>
        )}
        {globalError && (
          <div
            role="alert"
            className="mb-4 flex items-start gap-2 rounded-2xl border-[1.5px] border-accent bg-accent-soft px-4 py-3 text-[14px] font-medium text-accent-strong"
          >
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            <span>{globalError}</span>
          </div>
        )}

        {/* Summary strip */}
        <section aria-label="Stock summary" className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-3xl border-[1.5px] border-ink bg-jasmine p-4 shadow-[0_3px_0_0_var(--color-ink)]">
            <p className="text-[12px] font-bold uppercase tracking-wider text-ink-3">Active</p>
            <p className="font-display mt-1 text-[2rem] leading-none text-ink tabular-nums">
              {summary.activeCount}
            </p>
          </div>
          <div className="rounded-3xl border-[1.5px] border-ink bg-jasmine p-4 shadow-[0_3px_0_0_var(--color-ink)]">
            <p className="text-[12px] font-bold uppercase tracking-wider text-ink-3">Total units</p>
            <p className="font-display mt-1 text-[2rem] leading-none text-leaf tabular-nums">
              {summary.totalUnits}
            </p>
          </div>
          <div className="rounded-3xl border-[1.5px] border-ink bg-jasmine p-4 shadow-[0_3px_0_0_var(--color-ink)]">
            <p className="text-[12px] font-bold uppercase tracking-wider text-ink-3">Low (≤ 5)</p>
            <p className="font-display mt-1 text-[2rem] leading-none text-marigold-deep tabular-nums">
              {summary.lowCount}
            </p>
          </div>
          <div className="rounded-3xl border-[1.5px] border-ink bg-jasmine p-4 shadow-[0_3px_0_0_var(--color-ink)]">
            <p className="text-[12px] font-bold uppercase tracking-wider text-ink-3">Sold out</p>
            <p className="font-display mt-1 text-[2rem] leading-none text-accent tabular-nums">
              {summary.outCount}
            </p>
          </div>
        </section>

        {/* Mobile-friendly segmented navigation */}
        <nav
          aria-label="Inventory sections"
          className="mb-5 grid grid-cols-3 gap-1.5 rounded-[24px] border-[1.5px] border-ink bg-jasmine p-1.5 shadow-[0_4px_0_0_var(--color-ink)]"
        >
          <button
            type="button"
            onClick={() => setTab("stock")}
            aria-pressed={tab === "stock"}
            className={`flex min-h-[48px] items-center justify-center gap-1.5 rounded-[18px] px-2 text-[14px] font-bold transition-colors sm:text-[15px] ${
              tab === "stock" ? "bg-ink text-jasmine" : "text-ink hover:bg-surface-2"
            }`}
          >
            <Package className="h-4 w-4 shrink-0" aria-hidden />
            <span>Stock</span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (tab !== "form") startCreate();
            }}
            aria-pressed={tab === "form"}
            className={`flex min-h-[48px] items-center justify-center gap-1.5 rounded-[18px] px-2 text-[14px] font-bold transition-colors sm:text-[15px] ${
              tab === "form" ? "bg-ink text-jasmine" : "text-ink hover:bg-surface-2"
            }`}
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden />
            <span>{editingId !== null ? "Edit" : "Add"}</span>
          </button>
          <button
            type="button"
            onClick={() => setTab("log")}
            aria-pressed={tab === "log"}
            className={`flex min-h-[48px] items-center justify-center gap-1.5 rounded-[18px] px-2 text-[14px] font-bold transition-colors sm:text-[15px] ${
              tab === "log" ? "bg-ink text-jasmine" : "text-ink hover:bg-surface-2"
            }`}
          >
            <History className="h-4 w-4 shrink-0" aria-hidden />
            <span>Log</span>
          </button>
        </nav>

        {/* STOCK TAB */}
        {tab === "stock" && (
          <section className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-3"
                  aria-hidden
                />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search bouquet, SKU, or animation key…"
                  className="min-h-[48px] w-full rounded-full border-[1.5px] border-ink bg-surface pl-10 pr-4 text-[15px] text-ink outline-none placeholder:text-ink-3 focus:border-accent"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div
                  role="group"
                  aria-label="Reason for minus button"
                  className="flex items-center rounded-full border-[1.5px] border-ink bg-surface p-1"
                >
                  <button
                    type="button"
                    onClick={() => setDeductReason("store_sale")}
                    aria-pressed={deductReason === "store_sale"}
                    className={`min-h-9 rounded-full px-3 text-[12px] font-bold transition-colors ${
                      deductReason === "store_sale" ? "bg-marigold text-ink" : "text-ink-2"
                    }`}
                  >
                    − Store sale
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeductReason("online_order")}
                    aria-pressed={deductReason === "online_order"}
                    className={`min-h-9 rounded-full px-3 text-[12px] font-bold transition-colors ${
                      deductReason === "online_order" ? "bg-accent text-white" : "text-ink-2"
                    }`}
                  >
                    − Online order
                  </button>
                </div>

                <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border-[1.5px] border-ink bg-surface px-3.5 text-[13px] font-bold text-ink">
                  <input
                    type="checkbox"
                    checked={showInactive}
                    onChange={(e) => setShowInactive(e.target.checked)}
                    className="h-4 w-4 accent-accent"
                  />
                  Show hidden
                </label>
              </div>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="rounded-[28px] border-[1.5px] border-dashed border-line-strong bg-surface p-8 text-center">
                <p className="font-display text-[1.5rem] text-ink">No bouquets match</p>
                <p className="mt-1 text-[14px] text-ink-2">
                  Try clearing your search or tap <strong>Add</strong> to create your first item.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filteredProducts.map((product) => {
                  const busy = busyProductId === product.id;
                  const active = product.is_active === 1;
                  const out = product.stock === 0;
                  const low = !out && product.stock <= 5;
                  const flower = flowerFromKey(product.animation_key);
                  const thumb = resolveCardThumbnail(product);

                  return (
                    <article
                      key={product.id}
                      data-animation-key={product.animation_key}
                      data-flower={flower?.kind}
                      data-flower-color={flower?.color}
                      className={`flex flex-col justify-between rounded-[28px] border-[1.5px] border-ink p-4 shadow-[0_4px_0_0_var(--color-ink)] transition-opacity ${
                        active ? "bg-jasmine" : "bg-surface-2/80 opacity-85"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="relative h-[74px] w-[62px] shrink-0 overflow-hidden rounded-2xl border-[1.5px] border-ink bg-surface-2">
                          {thumb ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={thumb}
                              alt={product.name}
                              loading="lazy"
                              className={`h-full w-full object-cover ${out ? "opacity-60 grayscale" : ""}`}
                            />
                          ) : (
                            <span
                              className="flex h-full w-full items-center justify-center text-ink-3"
                              aria-hidden
                            >
                              <ImageOff className="h-5 w-5" />
                            </span>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <span className="rounded-full bg-surface-2 px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-ink-2">
                              {product.sku}
                            </span>
                            <div className="flex flex-wrap justify-end gap-1">
                              {!active && (
                                <span className="rounded-full border border-ink/30 bg-surface px-2.5 py-0.5 text-[11px] font-bold text-ink-2">
                                  Hidden
                                </span>
                              )}
                              {active && out && (
                                <span className="rounded-full bg-ink px-2.5 py-0.5 text-[11px] font-bold text-jasmine">
                                  Out
                                </span>
                              )}
                              {active && low && (
                                <span className="rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-bold text-white">
                                  Low
                                </span>
                              )}
                            </div>
                          </div>

                          <h2 className="font-product mt-1.5 text-[1.35rem] font-semibold leading-tight text-ink">
                            {product.name}
                          </h2>

                          <div className="mt-1.5 inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-surface px-2.5 py-0.5 text-[11px] font-semibold text-ink-2">
                            <span
                              aria-hidden
                              className="h-2.5 w-2.5 rounded-full border border-ink/50"
                              style={{ backgroundColor: flower?.color ?? "#c2185f" }}
                            />
                            <Sparkles className="h-3 w-3 text-accent" aria-hidden />
                            <span>{product.animation_key}</span>
                          </div>
                        </div>
                      </div>

                      {/* Large tap-friendly stock stepper */}
                      <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl border-[1.5px] border-ink bg-surface p-2">
                        <button
                          type="button"
                          disabled={busy || out}
                          onClick={() => void handleAdjust(product, -1)}
                          aria-label={`Remove 1 ${product.name} (${REASON_LABEL[deductReason]})`}
                          className="flex h-[54px] w-[54px] shrink-0 items-center justify-center rounded-xl border-[1.5px] border-ink bg-marigold text-ink shadow-[0_3px_0_0_var(--color-ink)] transition-transform active:translate-y-0.5 active:shadow-none disabled:border-line-strong disabled:bg-surface-2 disabled:text-ink-3 disabled:shadow-none"
                        >
                          <Minus className="h-6 w-6" aria-hidden />
                        </button>

                        <div className="min-w-0 text-center">
                          <p className="font-display text-[2.25rem] leading-none text-ink tabular-nums">
                            {product.stock}
                          </p>
                          <p className="mt-0.5 text-[11px] font-bold uppercase tracking-wider text-ink-3">
                            {busy ? "Saving…" : "in stock"}
                          </p>
                        </div>

                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleAdjust(product, 1)}
                          aria-label={`Restock 1 ${product.name}`}
                          className="flex h-[54px] w-[54px] shrink-0 items-center justify-center rounded-xl border-[1.5px] border-ink bg-leaf text-white shadow-[0_3px_0_0_var(--color-ink)] transition-transform active:translate-y-0.5 active:shadow-none disabled:opacity-60"
                        >
                          <Plus className="h-6 w-6" aria-hidden />
                        </button>
                      </div>

                      {/* Card footer actions */}
                      <div className="mt-3 grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => startEdit(product)}
                          className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border-[1.5px] border-ink bg-surface px-3 text-[13px] font-bold text-ink hover:bg-surface-2"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden />
                          Edit
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleToggleActive(product)}
                          className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border-[1.5px] border-line-strong bg-surface px-3 text-[13px] font-bold text-ink-2 hover:border-ink hover:text-ink disabled:opacity-50"
                        >
                          {active ? "Hide" : "Restore"}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* ADD / EDIT FORM TAB */}
        {tab === "form" && (
          <section className="mx-auto max-w-xl rounded-[32px] border-[1.5px] border-ink bg-jasmine p-5 shadow-[0_5px_0_0_var(--color-ink)] sm:p-7">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-[1.75rem] leading-none text-ink">
                  {editingId !== null ? "Edit bouquet" : "Add bouquet"}
                </h2>
                <p className="mt-1 text-[14px] text-ink-2">
                  Keep <code>animation_key</code> steady so flower cursor blooms never break.
                </p>
              </div>
              {editingId !== null && (
                <button
                  type="button"
                  onClick={startCreate}
                  className="rounded-full border border-line-strong bg-surface px-3 py-1.5 text-[12px] font-bold text-ink-2"
                >
                  New instead
                </button>
              )}
            </div>

            {formError && (
              <div
                role="alert"
                className="mb-4 rounded-2xl border-[1.5px] border-accent bg-accent-soft px-4 py-3 text-[14px] font-medium text-accent-strong"
              >
                {formError}
              </div>
            )}

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div>
                <label htmlFor="prod-name" className="mb-1.5 block text-[14px] font-bold text-ink">
                  Product name
                </label>
                <input
                  id="prod-name"
                  required
                  value={formName}
                  onChange={(e) => {
                    const next = e.target.value;
                    setFormName(next);
                    if (!slugTouched) setFormSlug(slugifyName(next));
                  }}
                  placeholder="Deep Red Rose Hand-tie"
                  className="min-h-[48px] w-full rounded-2xl border-[1.5px] border-ink bg-surface px-4 text-[16px] text-ink outline-none focus:border-accent"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="prod-sku" className="mb-1.5 block text-[14px] font-bold text-ink">
                    SKU
                  </label>
                  <input
                    id="prod-sku"
                    required
                    value={formSku}
                    onChange={(e) => setFormSku(e.target.value.toUpperCase())}
                    placeholder="SAR-009"
                    className="min-h-[48px] w-full rounded-2xl border-[1.5px] border-ink bg-surface px-4 text-[16px] uppercase text-ink outline-none focus:border-accent"
                  />
                </div>

                <div>
                  <label htmlFor="prod-slug" className="mb-1.5 block text-[14px] font-bold text-ink">
                    Slug
                  </label>
                  <input
                    id="prod-slug"
                    required
                    value={formSlug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setFormSlug(e.target.value.toLowerCase());
                    }}
                    placeholder="deep-red-rose-hand-tie"
                    className="min-h-[48px] w-full rounded-2xl border-[1.5px] border-ink bg-surface px-4 text-[15px] text-ink outline-none focus:border-accent"
                  />
                </div>
              </div>

              {editingId === null && (
                <div>
                  <label htmlFor="prod-stock" className="mb-1.5 block text-[14px] font-bold text-ink">
                    Initial stock
                  </label>
                  <input
                    id="prod-stock"
                    type="number"
                    min={0}
                    step={1}
                    inputMode="numeric"
                    required
                    value={formStock}
                    onChange={(e) => setFormStock(e.target.value)}
                    className="min-h-[48px] w-full rounded-2xl border-[1.5px] border-ink bg-surface px-4 text-[16px] tabular-nums text-ink outline-none focus:border-accent"
                  />
                </div>
              )}

              <div>
                <span className="mb-2 block text-[14px] font-bold text-ink">
                  Flower animation key
                </span>
                <div className="mb-2.5 flex flex-wrap gap-2">
                  {ANIMATION_KEY_PRESETS.map((preset) => {
                    const selected = formAnimKey === preset.key;
                    return (
                      <button
                        key={preset.key}
                        type="button"
                        onClick={() => setFormAnimKey(preset.key)}
                        aria-pressed={selected}
                        className={`inline-flex min-h-10 items-center gap-1.5 rounded-full border-[1.5px] px-3 text-[13px] font-semibold transition-colors ${
                          selected
                            ? "border-ink bg-ink text-jasmine"
                            : "border-line-strong bg-surface text-ink hover:border-ink"
                        }`}
                      >
                        <span
                          aria-hidden
                          className="h-3 w-3 rounded-full border border-ink/40"
                          style={{ backgroundColor: preset.flower.color }}
                        />
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
                <input
                  id="prod-anim"
                  aria-label="Custom animation_key"
                  required
                  value={formAnimKey}
                  onChange={(e) => setFormAnimKey(e.target.value.toLowerCase())}
                  placeholder="rose-red"
                  className="min-h-[46px] w-full rounded-2xl border-[1.5px] border-ink bg-surface px-4 text-[15px] text-ink outline-none focus:border-accent"
                />
              </div>

              {/* Bouquet photo picker & mobile upload */}
              <div className="space-y-3 rounded-3xl border-[1.5px] border-ink bg-surface p-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="block text-[14px] font-bold text-ink">Bouquet photo</span>
                    <span className="block text-[12px] text-ink-3">
                      Pick a studio photo or upload straight from your phone.
                    </span>
                  </div>
                  {formImageUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        setFormImageUrl("");
                        setPhotoNote(null);
                      }}
                      className="inline-flex min-h-9 items-center gap-1 rounded-full border border-line-strong bg-jasmine px-3 text-[12px] font-bold text-ink-2 hover:border-ink"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden />
                      Clear
                    </button>
                  )}
                </div>

                {/* Live preview + upload button */}
                <div className="flex items-center gap-3.5">
                  <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-2xl border-[1.5px] border-ink bg-surface-2">
                    {formImageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={formImageUrl}
                        alt="Bouquet preview"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="flex h-full w-full flex-col items-center justify-center gap-1 px-1 text-center text-[10px] font-bold text-ink-3">
                        <ImageOff className="h-5 w-5" aria-hidden />
                        Plate
                      </span>
                    )}
                  </div>

                  <div className="min-w-0 flex-1 space-y-1.5">
                    <label className="inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-full border-[1.5px] border-ink bg-marigold px-4 text-[14px] font-bold text-ink shadow-[0_3px_0_0_var(--color-ink)] active:translate-y-0.5 active:shadow-none">
                      {photoBusy ? (
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                      ) : (
                        <Camera className="h-4 w-4" aria-hidden />
                      )}
                      <span>{photoBusy ? "Compressing…" : "Upload or take photo"}</span>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={photoBusy}
                        className="sr-only"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          e.target.value = "";
                          void handlePhotoUpload(file);
                        }}
                      />
                    </label>
                    <p className="text-[12px] text-ink-3">
                      {photoNote ?? "Auto-resized to max 720px (WebP/JPEG, under 250 KB)."}
                    </p>
                  </div>
                </div>

                {/* Existing preview photos */}
                <div>
                  <span className="mb-2 block text-[12px] font-bold uppercase tracking-wider text-ink-3">
                    Or choose an existing photo
                  </span>
                  <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
                    <button
                      type="button"
                      onClick={() => {
                        setFormImageUrl("");
                        setPhotoNote(null);
                      }}
                      aria-pressed={!formImageUrl}
                      className={`flex aspect-[4/5] flex-col items-center justify-center gap-1 rounded-2xl border-[1.5px] bg-surface-2 px-1 text-center text-[11px] font-bold text-ink-2 transition-transform ${
                        !formImageUrl
                          ? "border-accent ring-2 ring-accent"
                          : "border-line-strong hover:border-ink"
                      }`}
                    >
                      <ImageOff className="h-4 w-4" aria-hidden />
                      None
                    </button>
                    {EXISTING_PHOTO_OPTIONS.map((opt) => {
                      const selected = formImageUrl === opt.url;
                      return (
                        <button
                          key={opt.url}
                          type="button"
                          onClick={() => {
                            setFormImageUrl(opt.url);
                            setPhotoNote(null);
                          }}
                          aria-pressed={selected}
                          aria-label={`Use photo for ${opt.label}`}
                          title={opt.label}
                          className={`relative aspect-[4/5] overflow-hidden rounded-2xl border-[1.5px] bg-surface-2 transition-transform ${
                            selected
                              ? "border-accent ring-2 ring-accent"
                              : "border-line-strong hover:border-ink"
                          }`}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={opt.url}
                            alt={opt.label}
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <label className="flex min-h-[52px] cursor-pointer items-center justify-between gap-3 rounded-2xl border-[1.5px] border-ink bg-surface px-4">
                <span>
                  <span className="block text-[14px] font-bold text-ink">Active on storefront</span>
                  <span className="block text-[12px] text-ink-3">
                    Turn off to soft-delete while keeping movement history.
                  </span>
                </span>
                <input
                  type="checkbox"
                  checked={formActive}
                  onChange={(e) => setFormActive(e.target.checked)}
                  className="h-5 w-5 shrink-0 accent-accent"
                />
              </label>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setTab("stock")}
                  className="min-h-[52px] flex-1 rounded-full border-[1.5px] border-ink bg-surface px-4 text-[15px] font-bold text-ink"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingForm}
                  className="flex min-h-[52px] flex-[2] items-center justify-center gap-2 rounded-full border-[1.5px] border-ink bg-accent px-5 text-[15px] font-bold text-white shadow-[0_4px_0_0_var(--color-ink)] active:translate-y-0.5 active:shadow-none disabled:opacity-60"
                >
                  {savingForm && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
                  {editingId !== null ? "Save changes" : "Add bouquet"}
                </button>
              </div>
            </form>
          </section>
        )}

        {/* MOVEMENT LOG TAB */}
        {tab === "log" && (
          <section className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {(["all", "online_order", "store_sale", "restock"] as LogFilter[]).map((filter) => {
                const selected = logFilter === filter;
                return (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => setLogFilter(filter)}
                    aria-pressed={selected}
                    className={`min-h-[42px] rounded-full border-[1.5px] px-4 text-[13px] font-bold transition-colors ${
                      selected
                        ? "border-ink bg-ink text-jasmine"
                        : "border-line-strong bg-surface text-ink hover:border-ink"
                    }`}
                  >
                    {filter === "all" ? "All" : REASON_LABEL[filter]}
                  </button>
                );
              })}
            </div>

            {filteredMovements.length === 0 ? (
              <div className="rounded-[28px] border-[1.5px] border-dashed border-line-strong bg-surface p-8 text-center">
                <p className="font-display text-[1.45rem] text-ink">No movements yet</p>
                <p className="mt-1 text-[14px] text-ink-2">
                  Adjust stock with <strong>+</strong> or <strong>−</strong> to see entries here.
                </p>
              </div>
            ) : (
              <ul className="space-y-2.5">
                {filteredMovements.map((m) => (
                  <li
                    key={m.id}
                    className="flex items-center justify-between gap-3 rounded-3xl border-[1.5px] border-ink bg-jasmine p-4 shadow-[0_3px_0_0_var(--color-ink)]"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-ink">
                        {m.product_name}{" "}
                        <span className="text-[12px] font-bold text-ink-3">({m.product_sku})</span>
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[12px] text-ink-3">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${REASON_BADGE[m.reason]}`}
                        >
                          {REASON_LABEL[m.reason]}
                        </span>
                        <span>{m.user_email ?? "Checkout"}</span>
                        <span>·</span>
                        <span>{formatTimestamp(m.created_at)}</span>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 rounded-2xl border-[1.5px] border-ink px-3 py-1.5 font-display text-[1.3rem] leading-none tabular-nums ${
                        m.delta > 0 ? "bg-ok-soft text-ok" : "bg-accent-soft text-accent"
                      }`}
                    >
                      {m.delta > 0 ? `+${m.delta}` : m.delta}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
