import "./globals.css";
import type { Metadata } from "next";
import { headers } from "next/headers";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),

  title: {
    default: "oktalion.de",
    template: "%s | oktalion.de"
  },

  description:
    "Vor‑Ort Technische Hilfe & Schulung für Senioren in Berlin & Potsdam. Feste Pakete, echte Termine, sichere Online‑Zahlung.",

  icons: {
    icon: "/favicon.ico"
  },

  openGraph: {
    title: "oktalion.de",
    description:
      "Vor‑Ort Technische Hilfe & Schulung für Senioren in Berlin & Potsdam. Feste Pakete, echte Termine, sichere Online‑Zahlung.",
    url: siteUrl,
    siteName: "oktalion.de",
    type: "website",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "oktalion.de"
      }
    ]
  },

  twitter: {
    card: "summary_large_image",
    images: ["/og.png"]
  },

  robots: {
    index: true,
    follow: true
  }
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const h = await headers();
  const locale = h.get("x-locale") || "de";

  return (
    <html lang={locale}>
      <body className="min-h-screen bg-white text-zinc-900">{children}</body>
    </html>
  );
}
