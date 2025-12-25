import type { Metadata } from "next";
import { alternatesFor, type Locale } from "@/lib/seo";

const meta: Record<Locale, { title: string; desc: string; h1: string; p: string; listTitle: string; list: string[]; cta: string }> = {
  de: {
    title: "Vor‑Ort Technische Hilfe für Senioren in Berlin",
    desc: "Geduldige Vor‑Ort Technische Hilfe & Schulung für Senioren in Berlin. Pakete wählen, freien Termin buchen, online bezahlen.",
    h1: "Vor‑Ort Technische Hilfe in Berlin",
    p: "Wir bieten freundliche Vor‑Ort Technische Hilfe und Schulung in Berlin an (keine Fernwartung). Wählen Sie ein Paket und buchen Sie online.",
    listTitle: "Bezirke in Berlin (Auswahl)",
    list: [
      "Mitte",
      "Friedrichshain‑Kreuzberg",
      "Pankow",
      "Charlottenburg‑Wilmersdorf",
      "Spandau",
      "Steglitz‑Zehlendorf",
      "Tempelhof‑Schöneberg",
      "Neukölln",
      "Treptow‑Köpenick",
      "Marzahn‑Hellersdorf",
      "Lichtenberg",
      "Reinickendorf"
    ],
    cta: "Termin buchen"
  },
  ru: {
    title: "Выездная техническая помощь в Берлине",
    desc: "Выездная техническая помощь и обучение в Берлине. Пакеты, реальные слоты, онлайн‑оплата.",
    h1: "Выездная помощь в Берлине",
    p: "Помогаем на месте в Берлине (без удалённого доступа): смартфон, компьютер, Wi‑Fi, принтер, Smart TV. Выберите пакет и забронируйте онлайн.",
    listTitle: "Районы Берлина (пример)",
    list: [
      "Mitte",
      "Friedrichshain‑Kreuzberg",
      "Pankow",
      "Charlottenburg‑Wilmersdorf",
      "Spandau",
      "Steglitz‑Zehlendorf",
      "Tempelhof‑Schöneberg",
      "Neukölln",
      "Treptow‑Köpenick",
      "Marzahn‑Hellersdorf",
      "Lichtenberg",
      "Reinickendorf"
    ],
    cta: "Записаться"
  },
  uk: {
    title: "Виїзна технічна допомога в Берліні",
    desc: "Виїзна технічна допомога та навчання в Берліні. Пакети, реальні слоти, онлайн‑оплата.",
    h1: "Виїзна допомога в Берліні",
    p: "Допомагаємо на місці в Берліні (без віддаленого доступу): смартфон, комп’ютер, Wi‑Fi, принтер, Smart TV. Оберіть пакет і забронюйте онлайн.",
    listTitle: "Райони Берліна (приклад)",
    list: [
      "Mitte",
      "Friedrichshain‑Kreuzberg",
      "Pankow",
      "Charlottenburg‑Wilmersdorf",
      "Spandau",
      "Steglitz‑Zehlendorf",
      "Tempelhof‑Schöneberg",
      "Neukölln",
      "Treptow‑Köpenick",
      "Marzahn‑Hellersdorf",
      "Lichtenberg",
      "Reinickendorf"
    ],
    cta: "Записатися"
  }
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const l = (["de", "ru", "uk"].includes(locale) ? locale : "de") as Locale;
  return { title: meta[l].title, description: meta[l].desc, alternates: alternatesFor("berlin", l) };
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const l = (["de", "ru", "uk"].includes(locale) ? locale : "de") as Locale;
  const t = meta[l];

  return (
    <div className="grid gap-6">
      <section className="card border-brand-100 bg-gradient-to-br from-brand-50 to-white p-6 md:p-8">
        <div className="badge-brand w-fit">Berlin</div>
        <h1 className="mt-3 text-3xl font-semibold">{t.h1}</h1>
        <p className="mt-2 max-w-3xl text-zinc-700">{t.p}</p>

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
          <a className="link-brand" href={`/${l}/potsdam`}>Potsdam</a>
        </div>
      </section>
    </div>
  );
}
