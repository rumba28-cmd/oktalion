import Image from "next/image";
import { notFound } from "next/navigation";
import { CookieBanner } from "@/components/CookieBanner";
import { LanguageSwitch } from "@/components/LanguageSwitch";
import { MainNav } from "@/components/MainNav";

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
  if (!locales.includes(locale as any)) notFound();

  const t = navLabels[locale] ?? navLabels.de;

  return (
    <>
      <header className="sticky top-0 z-40 border-b bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <a href={`/${locale}`} className="flex items-center gap-3">
            <Image src="/logo.png" alt="oktalion" width={160} height={40} priority />
          </a>

          <MainNav locale={locale} labels={t} />

          <div className="flex items-center gap-3">
            <a className="rounded-md px-3 py-2 text-sm font-semibold text-zinc-900 ring-1 ring-transparent transition hover:bg-brand-50 hover:text-brand-900 hover:ring-brand-200 focus:outline-none focus:ring-2 focus:ring-brand-200" href="tel:+4916096443697">
              +49 (0) 160 964 436 97
            </a>
            <LanguageSwitch locale={locale} />
          </div>
        </div>
      </header>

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
