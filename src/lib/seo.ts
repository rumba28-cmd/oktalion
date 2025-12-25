import type { Metadata } from "next";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
const locales = ["de", "ru", "uk"] as const;
export type Locale = (typeof locales)[number];

export function alternatesFor(path: string, locale: Locale): Metadata["alternates"] {
  // path должен быть вида "" или "leistungen" без ведущего /
  const normalized = path ? `/${path}` : "";
  const languages: Record<string, string> = {};

  for (const l of locales) {
    languages[l] = `${siteUrl}/${l}${normalized}`;
  }

  // x-default: дефолтный язык для поисковиков (обычно DE)
  languages["x-default"] = `${siteUrl}/de${normalized}`;

  return {
    // canonical должен указывать на саму страницу этой локали (self-canonical)
    canonical: `${siteUrl}/${locale}${normalized}`,
    languages
  };
}
