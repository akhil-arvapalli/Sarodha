/**
 * The add-to-cart flourish: a small round copy of the bouquet's photo leaves
 * the card and lands in the header's cart, which then gives a short bump.
 * The header listens for CART_ADD_EVENT and comes back on screen if it was
 * tucked away, so the cart is always there to land in.
 */

export const CART_ADD_EVENT = "sarodha:cart-add";

const SIZE = 56;

export function flyToCart(from: Element | null, imageSrc?: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(CART_ADD_EVENT));

  if (!from || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const cart = document.querySelector<HTMLElement>("[data-cart-pill]");
  if (!cart) return;

  const a = from.getBoundingClientRect();
  const b = cart.getBoundingClientRect();
  const x0 = a.left + a.width / 2;
  const y0 = a.top + a.height / 2;
  const dx = b.left + b.width / 2 - x0;
  // a tucked header reports a position above the screen; aim where it will be
  const dy = (b.top < 0 ? 40 : b.top + b.height / 2) - y0;

  // Two nested boxes: the outer one only moves sideways, the inner one only
  // moves up, each on its own easing. Together they trace a curve.
  const outer = document.createElement("div");
  outer.style.cssText = `position:fixed;left:${x0 - SIZE / 2}px;top:${y0 - SIZE / 2}px;width:${SIZE}px;height:${SIZE}px;z-index:60;pointer-events:none;`;
  const inner = document.createElement("div");
  inner.style.cssText =
    "width:100%;height:100%;border-radius:50%;border:1.5px solid var(--color-ink);background:var(--color-marigold) center/cover no-repeat;";
  if (imageSrc) inner.style.backgroundImage = `url(${JSON.stringify(imageSrc)})`;
  outer.appendChild(inner);
  document.body.appendChild(outer);

  const timing = { duration: 720, fill: "forwards" as const };
  outer.animate(
    [{ transform: "translateX(0)" }, { transform: `translateX(${dx}px)` }],
    { ...timing, easing: "cubic-bezier(0.3, 0.7, 0.4, 1)" },
  );
  const rise = inner.animate(
    [
      { transform: "translateY(0) scale(0.4)", opacity: 0 },
      { transform: "translateY(-30px) scale(1)", opacity: 1, offset: 0.2 },
      { transform: `translateY(${dy}px) scale(0.35)`, opacity: 1 },
    ],
    { ...timing, easing: "cubic-bezier(0.45, 0, 0.75, 0.6)" },
  );
  rise.onfinish = () => {
    outer.remove();
    cart.animate(
      [{ transform: "scale(1)" }, { transform: "scale(1.2)" }, { transform: "scale(1)" }],
      { duration: 340, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
  };
}
