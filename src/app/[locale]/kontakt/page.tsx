import type { Metadata } from "next";
import { alternatesFor, type Locale } from "@/lib/seo";
import { ContactForm } from "@/components/ContactForm";

const meta: Record<Locale, { title: string; desc: string }> = {
  de: { title: "Kontakt | Digitale Hilfe zu Hause (Berlin/Potsdam)", desc: "Fragen? Schreiben Sie uns oder rufen Sie an. Termine werden online gebucht." },
  ru: { title: "Контакты | Цифровая помощь на дому", desc: "Вопросы? Напишите или позвоните. Запись на визит — онлайн." },
  uk: { title: "Контакти | Цифрова допомога вдома", desc: "Питання? Напишіть або зателефонуйте. Запис — онлайн." }
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const l = (["de", "ru", "uk"].includes(locale) ? locale : "de") as Locale;
  return { title: meta[l].title, description: meta[l].desc, alternates: alternatesFor("kontakt", l) };
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;

  const t =
    locale === "ru"
      ? { h1: "Контакты", hint: "Запись на визит — через сайт (пакет → время → оплата)." }
      : locale === "uk"
      ? { h1: "Контакти", hint: "Запис на візит — через сайт (пакет → час → оплата)." }
      : { h1: "Kontakt", hint: "Hinweis: Termine werden online über die Seite gebucht (Paket → Termin → Zahlung)." };

  return (
    <div className="grid gap-6">
      <h1 className="text-3xl font-semibold">{t.h1}</h1>

      <div className="rounded-lg border p-4">
        <div className="text-zinc-700">Telefon / WhatsApp:</div>
        <a className="text-xl font-semibold underline" href="tel:+4916096443697">
          +49 (0) 160 964 436 97
        </a>

        <div className="mt-4 text-zinc-700">E-Mail:</div>
        <a className="font-semibold underline" href="mailto:info@oktalion.de">
          info@oktalion.de
        </a>

        <div className="mt-4 text-sm text-zinc-700">{t.hint}</div>
      </div>

      <ContactForm locale={locale as any} />
    </div>
  );
}
