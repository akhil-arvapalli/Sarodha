import type { MetadataRoute } from "next";
import { getProducts } from "@/lib/data";

export const dynamic = "force-dynamic";
const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://sarodha.in";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getProducts();
  const pages = ["", "/shop", "/decorations", "/contact"].map((p) => ({
    url: `${base}${p}`,
    lastModified: new Date(),
  }));
  return [
    ...pages,
    ...products.map((p) => ({
      url: `${base}/product/${p.id}`,
      lastModified: new Date(),
    })),
  ];
}
