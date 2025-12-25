import "./globals.css";
import type { Metadata } from "next";
import { headers } from "next/headers";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

const allowed = new Set(["de", "ru", "uk"]);

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "oktalion.de", template: "%s | oktalion.de" },
  description:
    "Vor‑Ort Technische Hilfe & Schulung für Senioren in Berlin & Potsdam. Feste Pakete, echte Termine, sichere Online‑Zahlung.",
  icons: { icon: "/favicon.ico" }
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const h = await headers();

  // middleware может ставить x-locale; если нет/битый — просто fallback на de
  const raw = (h.get("x-locale") || "de").toLowerCase();
  const locale = allowed.has(raw) ? raw : "de";

  return (
    <html lang={locale}>
      <body className="min-h-screen bg-white text-zinc-900">{children}</body>
    </html>
  );
}
