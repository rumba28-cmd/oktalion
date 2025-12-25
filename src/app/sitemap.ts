import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const locales = ["de", "ru", "uk"];

  const lastMod = process.env.SITEMAP_LASTMOD ? new Date(process.env.SITEMAP_LASTMOD) : undefined;

  const paths = [
    "",
    "leistungen",
    "termin-buchen",
    "faq",
    "kontakt",
    "impressum",
    "datenschutz",
    "agb-widerruf",
    "berlin",
    "potsdam"
  ];

  const urls: MetadataRoute.Sitemap = [];

  for (const locale of locales) {
    for (const p of paths) {
      urls.push({
        url: `${site}/${locale}${p ? `/${p}` : ""}`,
        ...(lastMod ? { lastModified: lastMod } : {})
      });
    }
  }

  return urls;
}
