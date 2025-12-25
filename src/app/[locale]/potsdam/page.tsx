import type { Metadata } from "next";
import { alternatesFor, type Locale } from "@/lib/seo";

const meta: Record<Locale, { title: string; desc: string; h1: string; p: string; note: string; listTitle: string; list: string[]; cta: string }> = {
  de: {
    title: "Vor‑Ort Technische Hilfe für Senioren in Potsdam",
    desc: "Vor‑Ort Technische Hilfe & Schulung für Senioren in Potsdam. Pakete wählen, Termin buchen, online bezahlen (ggf. mit Anfahrtszuschlag).",
    h1: "Vor‑Ort Technische Hilfe in Potsdam",
    p: "Wir bieten Vor‑Ort Technische Hilfe und Schulung in Potsdam an (keine Fernwartung). Buchen Sie online — Sie sehen nur freie Slots.",
    note: "Hinweis: Je nach Zone kann ein Anfahrts-/Zuschlag gelten (wird im Checkout automatisch angezeigt).",
    listTitle: "Stadtteile in Potsdam (Auswahl)",
    list: [
      "Innenstadt",
      "Babelsberg",
      "Bornstedt",
      "Golm",
      "Eiche",
      "Drewitz",
      "Schlaatz",
      "Waldstadt",
      "Kirchsteigfeld",
      "Griebnitzsee",
      "Fahrland",
      "Groß Glienicke"
    ],
    cta: "Termin buchen"
  },
  ru: {
    title: "Выездная техническая помощь в Потсдаме",
    desc: "Выездная техническая помощь и обучение в Потсдаме. Пакеты, реальные слоты, онлайн‑оплата (возможна доплата за выезд).",
    h1: "Выездная помощь в Потсдаме",
    p: "Помогаем на месте в Потсдаме (без удалённого доступа). Выберите пакет и забронируйте онлайн — календарь покажет только свободное время.",
    note: "Важно: возможна доплата за выезд (покажем автоматически перед оплатой).",
    listTitle: "Районы Потсдама (пример)",
    list: [
      "Innenstadt",
      "Babelsberg",
      "Bornstedt",
      "Golm",
      "Eiche",
      "Drewitz",
      "Schlaatz",
      "Waldstadt",
      "Kirchsteigfeld",
      "Griebnitzsee",
      "Fahrland",
      "Groß Glienicke"
    ],
    cta: "Записаться"
  },
  uk: {
    title: "Виїзна технічна допомога в Потсдамі",
    desc: "Виїзна технічна допомога та навчання в Потсдамі. Пакети, реальні слоти, онлайн‑оплата (можлива доплата за виїзд).",
    h1: "Виїзна допомога в Потсдамі",
    p: "Допомагаємо на місці в Потсдамі (без віддаленого доступу). Оберіть пакет і забронюйте онлайн — календар покаже лише вільний час.",
    note: "Важливо: можлива доплата за виїзд (покажемо автоматично перед оплатою).",
    listTitle: "Райони Потсдама (приклад)",
    list: [
      "Innenstadt",
      "Babelsberg",
      "Bornstedt",
      "Golm",
      "Eiche",
      "Drewitz",
      "Schlaatz",
      "Waldstadt",
      "Kirchsteigfeld",
      "Griebnitzsee",
      "Fahrland",
      "Groß Glienicke"
    ],
    cta: "Записатися"
  }
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const l = (["de", "ru", "uk"].includes(locale) ? locale : "de") as Locale;
  return { title: meta[l].title, description: meta[l].desc, alternates: alternatesFor("potsdam", l) };
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const l = (["de", "ru", "uk"].includes(locale) ? locale : "de") as Locale;
  const t = meta[l];

  return (
    <div className="grid gap-6">
      <section className="card-warm p-6 md:p-8">
        <div className="badge-warm w-fit">Potsdam</div>
        <h1 className="mt-3 text-3xl font-semibold">{t.h1}</h1>
        <p className="mt-2 max-w-3xl text-zinc-700">{t.p}</p>
        <div className="mt-4 notice-warm">{t.note}</div>

        <div className="mt-5 rounded-xl border border-zinc-200 bg-white/70 p-4">
          <div className="text-sm font-semibold">{t.listTitle}</div>
          <ul className="mt-2 list-disc pl-5 text-sm text-zinc-700">
            {t.list.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          <a className="btn-primary" href={`/${l}/termin-buchen`}>{t.cta}</a>
          <a className="btn-secondary" href={`/${l}/leistungen`}>
            {l === "ru" ? "Услуги и цены" : l === "uk" ? "Послуги та ціни" : "Leistungen & Preise"}
          </a>
        </div>

        <div className="mt-5 text-sm text-zinc-700">
          <b>{l === "ru" ? "Также работаем:" : l === "uk" ? "Також працюємо:" : "Auch verfügbar:"}</b>{" "}
          <a className="link-brand" href={`/${l}/berlin`}>Berlin</a>
        </div>
      </section>
    </div>
  );
}
