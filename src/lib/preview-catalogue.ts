import type { Category, Product } from "@/lib/types";

/**
 * Sample catalogue for local previews only.
 *
 * When `next dev` runs without a reachable database the storefront would be
 * empty, which makes it impossible to see the design. In development (never
 * in production) an empty catalogue falls back to these rows, which mirror
 * the shape of the seed data and use the photos in public/preview. They
 * cannot be checked out.
 */

const photo = (name: string) => `/preview/${name}.jpg`;

const uuid = (n: number) => `d0000000-0000-4000-8000-00000000000${n}`;

export const PREVIEW_CATEGORIES: Category[] = [
  { id: "c0000000-0000-4000-8000-000000000001", name: "Bouquets", slug: "bouquets" },
  { id: "c0000000-0000-4000-8000-000000000002", name: "Roses", slug: "roses" },
  { id: "c0000000-0000-4000-8000-000000000003", name: "Occasions", slug: "occasions" },
];

const [bouquets, roses, occasions] = PREVIEW_CATEGORIES.map((c) => c.id);

const row = (
  n: number,
  name: string,
  category_id: string,
  description: string,
  price: number,
  compare_price: number | null,
  stock: number,
  image: string,
  is_bestseller: boolean,
  is_featured: boolean,
  sku: string,
  slug: string,
): Product => ({
  id: uuid(n),
  category_id,
  sku,
  slug,
  name,
  description,
  price,
  compare_price,
  stock,
  image_url: photo(image),
  is_active: true,
  is_bestseller,
  is_featured,
});

export const PREVIEW_PRODUCTS: Product[] = [
  row(1, "Sunrise Mixed Bouquet", bouquets, "Orange and yellow roses with spray carnations, tied round and full.", 129900, 149900, 6, "flower-bouquet", true, true, "SAR-001", "sunrise-mixed-bouquet"),
  row(2, "Deep Red Rose Hand-tie", roses, "Twelve deep red roses with eucalyptus in a hand-folded wrap.", 74900, null, 8, "red-rose", true, true, "SAR-002", "deep-red-rose-hand-tie"),
  row(3, "Pink Tulip Bunch", bouquets, "Fifteen pink tulips, cut short so they open wide in a day.", 99900, 119900, 12, "pink-tulips", false, true, "SAR-003", "pink-tulip-bunch"),
  row(4, "White Tulip Wrap", occasions, "Ten white tulips in plain kraft. Quiet, and it lasts the week.", 89900, null, 3, "white-tulips", false, true, "SAR-004", "white-tulip-wrap"),
  row(5, "Orange Gerbera Posy", bouquets, "Seven orange gerberas with fern.", 54900, null, 14, "orange-gerbera", false, false, "SAR-005", "orange-gerbera-posy"),
  row(6, "Yellow Rose Dozen", roses, "A dozen yellow roses tied with waxed ribbon.", 84900, 99900, 9, "yellow-roses", false, false, "SAR-006", "yellow-rose-dozen"),
  row(7, "Red and Yellow Roses", roses, "A dozen red and a dozen yellow, tied together.", 149900, 169900, 5, "red-yellow-roses", true, false, "SAR-007", "red-and-yellow-roses"),
  row(8, "Garden Rose Bundle", occasions, "Loose garden roses by the armful, for filling your own vase.", 119900, null, 0, "roses-bundle", false, false, "SAR-008", "garden-rose-bundle"),
];

// Development, or a build made with NEXT_PUBLIC_PREVIEW_CATALOGUE=1. The flag
// exists so the browser tests can run against a production build without a
// database (`npm run test:e2e:prod`). Never set it on the live site: it would
// show sample bouquets that cannot be bought.
const isDev =
  process.env.NODE_ENV === "development" || process.env.NEXT_PUBLIC_PREVIEW_CATALOGUE === "1";

export function withPreviewProducts(products: Product[]): Product[] {
  return isDev && products.length === 0 ? PREVIEW_PRODUCTS : products;
}

export function withPreviewCategories(categories: Category[]): Category[] {
  return isDev && categories.length === 0 ? PREVIEW_CATEGORIES : categories;
}

export function previewProduct(id: string): Product | null {
  return isDev ? (PREVIEW_PRODUCTS.find((p) => p.id === id) ?? null) : null;
}

/** True when a list is the sample catalogue, which has no database behind it. */
export function isPreviewCatalogue(products: Pick<Product, "id">[]): boolean {
  return (
    isDev &&
    products.length > 0 &&
    products.every((p) => p.id.startsWith("d0000000-0000-4000-8000-"))
  );
}
