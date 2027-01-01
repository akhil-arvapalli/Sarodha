import type { Metadata } from "next";
import { InventoryConsole } from "@/components/inventory/inventory-console";

export const metadata: Metadata = {
  title: "Inventory Console",
  description: "Single-store live stock manager backed by Cloudflare Workers + D1.",
  robots: { index: false, follow: false },
};

export default function InventoryPage() {
  return <InventoryConsole />;
}
