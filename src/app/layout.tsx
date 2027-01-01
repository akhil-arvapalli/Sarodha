import type { Metadata, Viewport } from "next";
import { Anek_Latin, Rozha_One, Sancreek, Yrsa } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/cart-provider";
import { ToastProvider } from "@/components/toast-provider";

/** The wordmark's own face: the logo is set in Sancreek. */
const sancreek = Sancreek({
  variable: "--font-sancreek",
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

const rozha = Rozha_One({
  variable: "--font-rozha",
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

const yrsa = Yrsa({
  variable: "--font-yrsa",
  subsets: ["latin"],
  display: "swap",
});

const anek = Anek_Latin({
  variable: "--font-anek",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Sarodha — Flowers for Bengaluru, delivered today",
    template: "%s | Sarodha",
  },
  description:
    "Hand-tied bouquets from a Bengaluru flower studio, with live stock and same-day delivery. Event decoration enquiries welcome.",
  openGraph: {
    title: "Sarodha — Hand-tied bouquets, same-day delivery in Bengaluru",
    description:
      "Hand-tied bouquets with live stock and same-day delivery across Bengaluru.",
    siteName: "Sarodha",
    type: "website",
    url: "https://sarodha.vercel.app",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Sarodha — Hand-tied bouquets, same-day delivery in Bengaluru",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Sarodha — Hand-tied bouquets, same-day delivery in Bengaluru",
    description:
      "Hand-tied bouquets with live stock and same-day delivery across Bengaluru.",
    images: ["/opengraph-image"],
  },
  icons: {
    icon: [
      { url: '/icon.svg?v=3', type: 'image/svg+xml' },
      { url: '/favicon.svg?v=3', type: 'image/svg+xml' },
    ],
    shortcut: ['/favicon.svg?v=3'],
    apple: [
      { url: '/favicon.svg?v=3', type: 'image/svg+xml' },
    ],
  },
  manifest: '/site.webmanifest',
};

export const viewport: Viewport = {
  themeColor: "#d9679a",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${sancreek.variable} ${rozha.variable} ${yrsa.variable} ${anek.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <ToastProvider>
          <CartProvider>{children}</CartProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
