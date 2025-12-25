import type { Metadata } from "next";
import Image from "next/image";
import { alternatesFor, type Locale } from "@/lib/seo";

const copy: Record<Locale, any> = {
  de: {
    title: "Vor‑Ort Technische Hilfe für Senioren in Berlin & Potsdam",
    desc:
      "Vor‑Ort Technische Hilfe & Schulung für Senioren in Berlin & Potsdam. Feste Pakete, echte Termine, sichere Online‑Zahlung.",
    h1: "Digitale Hilfe zu Hause",
    sub: "Freundliche, geduldige technische Hilfe und Schulung – direkt bei Ihnen zu Hause. Keine Fernwartung, keine Pflege, keine Finanzberatung.",
    cta1: "Termin buchen",
    cta2: "Leistungen & Preise",
    howTitle: "So läuft der Termin ab",
    steps: [
      { t: "Paket wählen", d: "Feste Preise inkl. 19% MwSt." },
      { t: "Termin auswählen", d: "Kalender zeigt nur freie Slots." },
      { t: "Online bezahlen", d: "Bestätigung per E‑Mail + Rechnung als PDF." }
    ],
    areasTitle: "Gebiet",
    areasText: "Berlin & Potsdam (Berlin ggf. mit Zuschlag).",
    safeTitle: "Sicherheit",
    safeText: "Keine PIN/Bankdaten – sensible Eingaben machen Sie immer selbst."
  },
  ru: {
    title: "Цифровая помощь на дому – Берлин и Потсдам",
    desc:
      "Выездная техническая помощь и обучение. Фиксированные пакеты, реальные слоты, безопасная онлайн‑оплата.",
    h1: "Цифровая помощь на дому",
    sub: "Терпеливая техническая помощь и обучение у вас дома. Без удалённого доступа, не медицина/уход, не финансовые консультации.",
    cta1: "Записаться",
    cta2: "Услуги и цены",
    howTitle: "Как проходит визит",
    steps: [
      { t: "Выберите пакет", d: "Фиксированная цена (с НДС 19%)." },
      { t: "Выберите время", d: "Календарь показывает только свободные слоты." },
      { t: "Оплатите онлайн", d: "Подтверждение на e‑mail + PDF‑счёт." }
    ],
    areasTitle: "Районы",
    areasText: "Берлин и Потсдам (за Берлин возможна доплата).",
    safeTitle: "Безопасность",
    safeText: "Мы не просим PIN/банковские данные — всё вводите только вы."
  },
  uk: {
    title: "Цифрова допомога вдома – Берлін і Потсдам",
    desc:
      "Виїзна технічна допомога та навчання. Фіксовані пакети, реальні слоти, безпечна онлайн‑оплата.",
    h1: "Цифрова допомога вдома",
    sub: "Терпляча технічна допомога та навчання у вас вдома. Без віддаленого доступу, не медицина/догляд, не фінансові консультації.",
    cta1: "Записатися",
    cta2: "Послуги та ціни",
    howTitle: "Як проходить візит",
    steps: [
      { t: "Оберіть пакет", d: "Фіксована ціна (з ПДВ 19%)." },
      { t: "Оберіть час", d: "Календар показує лише вільні слоти." },
      { t: "Оплатіть онлайн", d: "Підтвердження на e‑mail + PDF‑рахунок." }
    ],
    areasTitle: "Райони",
    areasText: "Берлін і Потсдам (за Берлін можлива доплата).",
    safeTitle: "Безпека",
    safeText: "Ми не просимо PIN/банківські дані — усе вводите лише ви."
  }
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const l = (["de", "ru", "uk"].includes(locale) ? locale : "de") as Locale;

  return {
    title: copy[l].title,
    description: copy[l].desc,
    alternates: alternatesFor("", l)
  };
}

function localBusinessJsonLd(locale: string) {
  const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const url = `${site}/${locale}`;

  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${url}#localbusiness`,
    name: "oktalion.de",
    url,
    telephone: "+4916096443697",
    image: `${site}/logo.png`,
    address: {
      "@type": "PostalAddress",
      streetAddress: "Schilfhof 13",
      postalCode: "14478",
      addressLocality: "Potsdam",
      addressCountry: "DE"
    },
    areaServed: ["Berlin", "Potsdam"],
    description:
      "Vor-Ort technische Hilfe und Schulung rund um Smartphone, Tablet, WLAN, Computer, Drucker und Smart-TV.",
    priceRange: "€€"
  };
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const l = (["de", "ru", "uk"].includes(locale) ? locale : "de") as Locale;
  const t = copy[l];

  return (
    <div className="grid gap-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd(locale)) }} />

      <section className="card border-brand-100 bg-gradient-to-br from-brand-50 to-white p-6 md:p-10">
        <div className="grid items-center gap-8 md:grid-cols-2">
          <div>
            <div className="badge-brand w-fit">Berlin • Potsdam</div>

            <h1 className="mt-3 text-3xl font-semibold leading-tight md:text-4xl">{t.h1}</h1>
            <p className="mt-3 max-w-2xl text-lg text-zinc-700">{t.sub}</p>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <a className="btn-primary" href={`/${l}/termin-buchen`}>
                {t.cta1}
              </a>
              <a className="btn-secondary" href={`/${l}/leistungen`}>
                {t.cta2}
              </a>
            </div>

            <div className="mt-5 notice-warm">
              <b>{locale === "ru" ? "Важно:" : locale === "uk" ? "Важливо:" : "Wichtig:"}</b> 
              {locale === "ru"
                ? "только выезд (без удалённого доступа)."
                : locale === "uk"
                ? "лише виїзд (без віддаленого доступу)."
                : "nur Vor‑Ort (keine Fernwartung)."}
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border bg-white">
            <Image
              src="/photos/hero.webp"
              alt={locale === "ru" ? "Выездная цифровая помощь на дому" : locale === "uk" ? "Виїзна цифрова допомога вдома" : "Digitale Hilfe zu Hause"}
              width={1920}
              height={1200}
              priority
            />
          </div>
        </div>
      </section>

      <section className="grid gap-4">
        <h2 className="text-xl font-semibold">{t.howTitle}</h2>
        <div className="grid gap-3 md:grid-cols-3">
          {t.steps.map((s: any, i: number) => (
            <div key={i} className="card p-4">
              <div className="font-semibold">{s.t}</div>
              <div className="mt-2 text-zinc-700">{s.d}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-4">
        <h2 className="text-xl font-semibold">
          {locale === "ru" ? "Чем я помогаю" : locale === "uk" ? "Чим я допомагаю" : "Wobei ich helfe"}
        </h2>

        <div className="grid gap-3 md:grid-cols-2">
          <div className="card p-4">
            <div className="grid gap-3 sm:grid-cols-[160px_1fr] sm:items-center">
              <div className="overflow-hidden rounded-xl border bg-white">
                <Image src="/photos/illus-phone.webp" alt="" width={1200} height={800} />
              </div>
              <div>
                <div className="text-lg font-semibold">
                  {locale === "ru" ? "Телефон и мессенджеры" : locale === "uk" ? "Телефон і месенджери" : "Smartphone & Messenger"}
                </div>
                <div className="mt-1 text-zinc-700">
                  {locale === "ru"
                    ? "WhatsApp, звонки, контакты, фото — спокойно и понятно."
                    : locale === "uk"
                    ? "WhatsApp, дзвінки, контакти, фото — спокійно і зрозуміло."
                    : "WhatsApp, Anrufe, Kontakte, Fotos – ruhig und verständlich."}
                </div>
              </div>
            </div>
          </div>

          <div className="card p-4">
            <div className="grid gap-3 sm:grid-cols-[160px_1fr] sm:items-center">
              <div className="overflow-hidden rounded-xl border bg-white">
                <Image src="/photos/illus-wifi.webp" alt="" width={1200} height={800} />
              </div>
              <div>
                <div className="text-lg font-semibold">
                  {locale === "ru" ? "Wi‑Fi дома" : locale === "uk" ? "Wi‑Fi вдома" : "WLAN zu Hause"}
                </div>
                <div className="mt-1 text-zinc-700">
                  {locale === "ru"
                    ? "Подключение устройств, роутер, стабильный интернет."
                    : locale === "uk"
                    ? "Підключення пристроїв, роутер, стабільний інтернет."
                    : "Geräte verbinden, Router prüfen, stabiles WLAN."}
                </div>
              </div>
            </div>
          </div>

          <div className="card p-4">
            <div className="grid gap-3 sm:grid-cols-[160px_1fr] sm:items-center">
              <div className="overflow-hidden rounded-xl border bg-white">
                <Image src="/photos/illus-safety.webp" alt="" width={1200} height={800} />
              </div>
              <div>
                <div className="text-lg font-semibold">
                  {locale === "ru" ? "Безопасность" : locale === "uk" ? "Безпека" : "Sicherheit"}
                </div>
                <div className="mt-1 text-zinc-700">
                  {locale === "ru"
                    ? "Мы не просим PIN/банковские данные — всё вводите только вы."
                    : locale === "uk"
                    ? "Ми не просимо PIN/банківські дані — все вводите лише ви."
                    : "Keine PIN/Bankdaten – sensible Eingaben machen Sie selbst."}
                </div>
              </div>
            </div>
          </div>

          <div className="card p-4">
            <div className="grid gap-3 sm:grid-cols-[160px_1fr] sm:items-center">
              <div className="overflow-hidden rounded-xl border bg-white">
                <Image src="/photos/illus-invoice.webp" alt="" width={1200} height={800} />
              </div>
              <div>
                <div className="text-lg font-semibold">
                  {locale === "ru" ? "Оплата и счёт" : locale === "uk" ? "Оплата і рахунок" : "Zahlung & Rechnung"}
                </div>
                <div className="mt-1 text-zinc-700">
                  {locale === "ru"
                    ? "Онлайн‑оплата (Stripe) и PDF‑квитанция на e‑mail."
                    : locale === "uk"
                    ? "Онлайн‑оплата (Stripe) і PDF‑квитанція на e‑mail."
                    : "Online-Zahlung (Stripe) + PDF-Rechnung per E‑Mail."}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>


      <section className="grid gap-3 md:grid-cols-2">
        <div className="card p-4">
          <div className="font-semibold">{t.areasTitle}</div>
          <div className="mt-2 text-zinc-700">
            {t.areasText}
            <div className="mt-3 flex flex-wrap gap-3 text-sm">
              <a className="link-brand" href={`/${locale}/berlin`}>Berlin</a>
              <a className="link-brand" href={`/${locale}/potsdam`}>Potsdam</a>
            </div>
          </div>
        </div>

</section>
    </div>
  );
}
