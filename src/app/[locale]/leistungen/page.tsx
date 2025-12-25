import type { Metadata } from "next";
import { alternatesFor, type Locale } from "@/lib/seo";
import { prisma } from "@/lib/prisma";

const meta: Record<Locale, { title: string; desc: string }> = {
  de: {
    title: "Leistungen & Preise (inkl. 19% MwSt.)",
    desc: "Transparente Festpreise für Vor-Ort Hilfe in Berlin & Potsdam. Pakete wählen und online buchen."
  },
  ru: {
    title: "Услуги и цены (включая НДС 19%)",
    desc: "Выездная помощь в Берлине и Потсдаме. Выберите пакет и забронируйте онлайн."
  },
  uk: {
    title: "Послуги та ціни (включаючи ПДВ 19%)",
    desc: "Виїзна допомога в Берліні та Потсдамі. Оберіть пакет і забронюйте онлайн."
  }
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const l = (["de", "ru", "uk"].includes(locale) ? locale : "de") as Locale;

  return {
    title: meta[l].title,
    description: meta[l].desc,
    alternates: alternatesFor("leistungen", l)
  };
}

type Copy = { short: string; includes: string[] };

const copyByCode: Record<string, Record<"de" | "ru" | "uk", Copy>> = {
  A: {
    de: { short: "WhatsApp, Anrufe, Kontakte – ruhig erklärt, direkt vor Ort.", includes: ["WhatsApp einrichten", "Kontakte/Chats ordnen", "Anrufe & Lautsprecher", "Fotos senden/empfangen"] },
    ru: { short: "WhatsApp, звонки, контакты — спокойно объясняю у вас дома.", includes: ["Настройка WhatsApp", "Контакты/чаты", "Звонки и громкая связь", "Фото отправить/получить"] },
    uk: { short: "WhatsApp, дзвінки, контакти — спокійно поясню на місці.", includes: ["Налаштування WhatsApp", "Контакти/чати", "Дзвінки та гучний зв’язок", "Фото надіслати/отримати"] }
  },
  B: {
    de: { short: "Neues Smartphone: Setup, Basis‑Apps, Sicherheit – startklar in einem Termin.", includes: ["Einrichtung & Updates", "Apple/Google Konto", "WhatsApp/Telefon", "Sicherheit: PIN, Backup (ohne Bankdaten)"] },
    ru: { short: "Новый смартфон: настройка, нужные приложения, безопасность — за один визит.", includes: ["Первичная настройка и обновления", "Apple/Google аккаунт", "WhatsApp/звонки", "Безопасность: PIN, резервные копии (без банковских данных)"] },
    uk: { short: "Новий смартфон: налаштування, потрібні застосунки, безпека — за один візит.", includes: ["Початкове налаштування та оновлення", "Apple/Google акаунт", "WhatsApp/дзвінки", "Безпека: PIN, резервні копії (без банківських даних)"] }
  },
  C: {
    de: { short: "WLAN-Probleme lösen: Router, Empfang, Geräte verbinden.", includes: ["WLAN-Check vor Ort", "Geräte verbinden (Handy/Tablet)", "Basis-Optimierung", "Hinweise zur sicheren Nutzung"] },
    ru: { short: "Решаем проблемы Wi‑Fi: роутер, сигнал, подключение устройств.", includes: ["Проверка Wi‑Fi на месте", "Подключение устройств (телефон/планшет)", "Базовая оптимизация", "Советы по безопасному использованию"] },
    uk: { short: "Вирішуємо проблеми Wi‑Fi: роутер, сигнал, підключення пристроїв.", includes: ["Перевірка Wi‑Fi на місці", "Підключення пристроїв (телефон/планшет)", "Базова оптимізація", "Поради щодо безпечного використання"] }
  },
  D: {
    de: { short: "Computer + Drucker: Installation, Verbindung, typische Fehler beheben.", includes: ["Drucker/WLAN verbinden", "Treiber/Setup", "Scannen/Print testen", "Ordnung: Desktop/Dateien Basis"] },
    ru: { short: "Компьютер + принтер: установка, подключение, исправление ошибок.", includes: ["Подключение принтера/Wi‑Fi", "Драйверы/настройка", "Печать/скан тест", "Базовый порядок: рабочий стол/файлы"] },
    uk: { short: "Комп’ютер + принтер: встановлення, підключення, виправлення помилок.", includes: ["Підключення принтера/Wi‑Fi", "Драйвери/налаштування", "Друк/скан тест", "Базовий порядок: робочий стіл/файли"] }
  },
  E: {
    de: { short: "Sicherer Umgang: Updates, Passwörter, Betrugsprävention (ohne Finanzberatung).", includes: ["Updates & Geräteschutz", "Passwort-Manager (Basics)", "Phishing-Erkennung", "App-Berechtigungen prüfen"] },
    ru: { short: "Цифровая безопасность: обновления, пароли, защита от мошенников (не фин. консультации).", includes: ["Обновления и защита устройства", "Менеджер паролей (база)", "Как распознавать фишинг", "Проверка разрешений приложений"] },
    uk: { short: "Цифрова безпека: оновлення, паролі, захист від шахраїв (не фін. поради).", includes: ["Оновлення та захист пристрою", "Менеджер паролів (база)", "Як розпізнати фішинг", "Перевірка дозволів застосунків"] }
  },
  F: {
    de: { short: "Smart‑TV einrichten, Apps, WLAN und Basis-Erklärung.", includes: ["WLAN verbinden", "Streaming Apps installieren", "Fernbedienung erklären", "Sender/Quellen Ordnung"] },
    ru: { short: "Настройка Smart TV: Wi‑Fi, приложения, объяснение по шагам.", includes: ["Подключение к Wi‑Fi", "Установка приложений", "Объяснение пульта", "Каналы/источники — порядок"] },
    uk: { short: "Налаштування Smart TV: Wi‑Fi, застосунки, пояснення крок за кроком.", includes: ["Підключення до Wi‑Fi", "Встановлення застосунків", "Пояснення пульта", "Канали/джерела — порядок"] }
  }
};

function eur(cents: number) {
  return (cents / 100).toFixed(2);
}

function offersJsonLd(locale: "de" | "ru" | "uk", packages: any[]) {
  const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const url = `${site}/${locale}/leistungen`;

  const provider = {
    "@type": "LocalBusiness",
    "@id": `${site}/${locale}#localbusiness`,
    name: "oktalion.de",
    url: `${site}/${locale}`,
    telephone: "+4916096443697",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Schilfhof 13",
      postalCode: "14478",
      addressLocality: "Potsdam",
      addressCountry: "DE"
    },
    areaServed: ["Berlin", "Potsdam"]
  };

  const itemListElement = packages.map((p: any, idx: number) => {
    const title = locale === "ru" ? (p.titleRu ?? p.titleDe) : locale === "uk" ? (p.titleUk ?? p.titleDe) : p.titleDe;
    const extra = copyByCode[p.code]?.[locale];
    const short = extra?.short ?? (locale === "de" ? "Vor-Ort Hilfe & Schulung." : locale === "ru" ? "Выездная помощь и обучение." : "Виїзна допомога та навчання.");

    const bookingUrl = `${site}/${locale}/termin-buchen?pkg=${encodeURIComponent(p.code)}`;

    return {
      "@type": "ListItem",
      position: idx + 1,
      item: {
        "@type": "Offer",
        url: bookingUrl,
        priceCurrency: "EUR",
        price: eur(p.basePriceCents),
        availability: "https://schema.org/InStock",
        itemOffered: {
          "@type": "Service",
          name: `Paket ${p.code}: ${title}`,
          description: short,
          provider,
          areaServed: ["Berlin", "Potsdam"]
        }
      }
    };
  });

  return {
    "@context": "https://schema.org",
    "@type": "OfferCatalog",
    "@id": `${url}#offers`,
    url,
    inLanguage: locale,
    name: "Leistungen & Preise",
    provider,
    itemListElement
  };
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const l = (["de", "ru", "uk"].includes(locale) ? locale : "de") as "de" | "ru" | "uk";

  const packages = await prisma.servicePackage.findMany({
    where: { active: true },
    orderBy: [{ sortOrder: "asc" }, { code: "asc" }]
  });

  const surcharges = await prisma.surchargeRule.findMany({
    where: { active: true },
    orderBy: { code: "asc" }
  });

  const title = l === "ru" ? "Услуги и цены" : l === "uk" ? "Послуги та ціни" : "Leistungen & Preise";
  const intro =
    l === "ru"
      ? "Все цены указаны с НДС 19%. Бронирование: пакет → время → оплата → подтверждение на e‑mail."
      : l === "uk"
      ? "Усі ціни вказані з ПДВ 19%. Бронювання: пакет → час → оплата → підтвердження на e‑mail."
      : "Alle Preise sind inkl. 19% MwSt. Buchung: Paket → Termin → Zahlung → Bestätigung per E‑Mail.";

  const bookLabel = l === "ru" ? "Записаться" : l === "uk" ? "Записатися" : "Termin buchen";
  const includesTitle = l === "ru" ? "Что включено" : l === "uk" ? "Що включено" : "Enthalten";

  return (
    <div className="grid gap-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(offersJsonLd(l, packages)) }}
      />

      <section className="card border-brand-100 bg-gradient-to-br from-brand-50 to-white p-6 md:p-8">
        <div className="badge-brand w-fit">Berlin • Potsdam</div>

        <h1 className="mt-3 text-3xl font-semibold">{title}</h1>
        <p className="mt-2 max-w-3xl text-zinc-700">{intro}</p>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <a className="btn-primary" href={`/${l}/termin-buchen`}>
            {bookLabel}
          </a>
          <a className="btn-secondary" href={`/${l}/kontakt`}>
            {l === "ru" ? "Задать вопрос" : l === "uk" ? "Поставити питання" : "Frage stellen"}
          </a>
        </div>

        <div className="mt-4 text-sm text-zinc-700">
              <b>{l === "ru" ? "Зона обслуживания:" : l === "uk" ? "Зона обслуговування:" : "Leistungsgebiet:"}</b>{" "}
              <a className="link-brand" href={`/${l}/berlin`}>Berlin</a>{" "}
              · <a className="link-brand" href={`/${l}/potsdam`}>Potsdam</a>
            </div>

            <div className="mt-5 notice-warm">
          <b>{l === "ru" ? "Важно:" : l === "uk" ? "Важливо:" : "Wichtig:"}</b>{" "}
          {l === "ru"
            ? "только выезд (без удалённой поддержки)."
            : l === "uk"
            ? "лише виїзд (без віддаленої підтримки)."
            : "nur Vor‑Ort (keine Fernwartung)."}
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        {packages.map((p, idx) => {
          const localizedTitle =
            l === "ru" ? (p.titleRu ?? p.titleDe) : l === "uk" ? (p.titleUk ?? p.titleDe) : p.titleDe;

          const extra = copyByCode[p.code]?.[l];
          const short = extra?.short ?? (l === "de" ? "Vor-Ort Hilfe & Schulung." : l === "ru" ? "Выездная помощь и обучение." : "Виїзна допомога та навчання.");
          const includes = extra?.includes ?? [];

          return (
            <div key={p.id} className={(idx % 2 === 0 ? "card-soft" : "card-warm") + " p-5 transition hover:shadow-md"}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="badge-brand w-fit">Paket {p.code}</div>
                  <div className="text-lg font-semibold">{localizedTitle}</div>
                  <div className="mt-1 text-sm text-zinc-700">{short}</div>
                  <div className="mt-2 text-sm text-zinc-700">
                    {l === "ru" ? "Длительность" : l === "uk" ? "Тривалість" : "Dauer"}: {p.durationMin} min
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-lg font-semibold">{eur(p.basePriceCents)} €</div>
                  <div className="text-xs text-zinc-500">{l === "de" ? "inkl. MwSt." : l === "ru" ? "с НДС" : "з ПДВ"}</div>
                </div>
              </div>

              {includes.length ? (
                <div className="mt-4 rounded-xl border border-zinc-200 bg-white/70 p-4">
                  <div className="text-sm font-semibold">{includesTitle}</div>
                  <ul className="mt-2 list-disc pl-5 text-sm text-zinc-700">
                    {includes.map((x: string, i: number) => (
                      <li key={i}>{x}</li>
                    ))}
                  </ul>
                </div>
              ) : null}

              <div className="mt-4 flex flex-wrap gap-2">
                <a
                  className="btn-primary"
                  href={`/${l}/termin-buchen?pkg=${encodeURIComponent(p.code)}`}
                >
                  {bookLabel}
                </a>
                <a
                  className="btn-secondary"
                  href={`/${l}/termin-buchen?pkg=${encodeURIComponent(p.code)}`}
                >
                  {l === "ru" ? "Выбрать этот пакет" : l === "uk" ? "Обрати цей пакет" : "Dieses Paket wählen"}
                </a>
              </div>
            </div>
          );
        })}
      </div>

      <div className="card-warm p-5">
        <h2 className="text-xl font-semibold">
          {l === "ru" ? "Доплаты (если применимо)" : l === "uk" ? "Доплати (якщо застосовно)" : "Zuschläge (falls zutreffend)"}
        </h2>
        <ul className="mt-3 list-disc pl-5 text-zinc-700">
          {surcharges.map((s) => (
            <li key={s.id}>
              {s.titleDe}: {s.kind === "percent" ? `${s.value}%` : `${(s.value / 100).toFixed(2)} €`}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
