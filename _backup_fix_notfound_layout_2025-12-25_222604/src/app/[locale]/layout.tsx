import { redirect } from "next/navigation";
import { CookieBanner } from "@/components/CookieBanner";
import { SiteHeader } from "@/components/SiteHeader";

const locales = ["de", "ru", "uk"] as const;

const navLabels: Record<string, { services: string; book: string; faq: string; contact: string }> = {
  de: { services: "Leistungen", book: "Termin buchen", faq: "FAQ", contact: "Kontakt" },
  ru: { services: "Услуги", book: "Записаться", faq: "FAQ", contact: "Контакты" },
  uk: { services: "Послуги", book: "Записатися", faq: "FAQ", contact: "Контакти" }
};

export default async function LocaleLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  // В root layout notFound() нельзя. Делаем безопасный редирект на DE.
  if (!locales.includes(locale as any)) redirect("/de");

  const t = navLabels[locale] ?? navLabels.de;

  return (
    <>
      <SiteHeader locale={locale} labels={t} />

      <main className="mx-auto max-w-5xl px-4 py-10">{children}</main>

      <footer className="border-t bg-zinc-50">
        <div className="mx-auto grid max-w-5xl gap-4 px-4 py-10 text-sm text-zinc-700">
          <div className="flex flex-wrap gap-4">
            <a className="underline" href={`/${locale}/impressum`}>Impressum</a>
            <a className="underline" href={`/${locale}/datenschutz`}>Datenschutz</a>
            <a className="underline" href={`/${locale}/agb-widerruf`}>AGB/Widerruf</a>
            <a className="underline" href={`/${locale}/kontakt`}>{t.contact}</a>
          </div>

          <div className="text-xs text-zinc-600">
            © {new Date().getFullYear()} Korshunov Andriy, Schilfhof 13, 14478 Potsdam — technische Hilfe & Schulung
            (keine Pflege/Medizin/Finanzberatung)
          </div>
        </div>
      </footer>

      <CookieBanner />
    </>
  );
}
