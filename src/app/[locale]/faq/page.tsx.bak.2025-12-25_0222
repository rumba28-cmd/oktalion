import type { Metadata } from "next";
import { alternatesFor, type Locale } from "@/lib/seo";

const meta: Record<Locale, { title: string; desc: string }> = {
  de: { title: "FAQ", desc: "Häufige Fragen zur Vor‑Ort Hilfe, Buchung und Zahlung." },
  ru: { title: "FAQ", desc: "Частые вопросы про выезд, бронирование и оплату." },
  uk: { title: "FAQ", desc: "Поширені питання про виїзд, бронювання та оплату." }
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const l = (["de", "ru", "uk"].includes(locale) ? locale : "de") as Locale;
  return { title: meta[l].title, description: meta[l].desc, alternates: alternatesFor("faq", l) };
}

function faqJsonLd(locale: Locale, t: any) {
  const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const url = `${site}/${locale}/faq`;

  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${url}#faq`,
    url,
    inLanguage: locale,
    mainEntity: [
      { "@type": "Question", name: t.q1, acceptedAnswer: { "@type": "Answer", text: t.a1 } },
      { "@type": "Question", name: t.q2, acceptedAnswer: { "@type": "Answer", text: t.a2 } },
      { "@type": "Question", name: t.q3, acceptedAnswer: { "@type": "Answer", text: t.a3 } },
      { "@type": "Question", name: t.q4, acceptedAnswer: { "@type": "Answer", text: t.a4 } },
      { "@type": "Question", name: t.q5, acceptedAnswer: { "@type": "Answer", text: t.a5 } }
    ]
  };
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const l = (["de", "ru", "uk"].includes(locale) ? locale : "de") as Locale;

  const t =
    l === "ru"
      ? {
          h1: "FAQ",
          q1: "Это удалённо или выезд?",
          a1: "Только выезд (Berlin/Potsdam). Удалённой поддержки нет.",
          q2: "Как оплатить?",
          a2: "Оплата онлайн (Stripe). После оплаты вы получите подтверждение на e‑mail и PDF‑счёт/квитанцию.",
          q3: "Сколько длится визит?",
          a3: "Зависит от пакета (например 90 мин., 2 часа, 3 часа). Между визитами предусмотрен буфер.",
          q4: "Какие районы?",
          a4: "Berlin & Potsdam (в зависимости от зоны возможна доплата).",
          q5: "Можно отменить или перенести визит?",
          a5: "Да. Отмена/перенос бесплатно за 48 часов до визита. Если меньше 48 часов — возможна компенсация 50% стоимости. При неявке/невозможности попасть в квартиру — 100%. Подробности: AGB/Widerruf."
        }
      : l === "uk"
      ? {
          h1: "FAQ",
          q1: "Це віддалено чи виїзд?",
          a1: "Лише виїзд (Berlin/Potsdam). Віддаленої підтримки немає.",
          q2: "Як оплатити?",
          a2: "Онлайн‑оплата (Stripe). Після оплати ви отримаєте підтвердження на e‑mail та PDF‑рахунок/квитанцію.",
          q3: "Скільки триває візит?",
          a3: "Залежить від пакета (наприклад 90 хв, 2 год, 3 год). Між візитами передбачено буфер.",
          q4: "Які райони?",
          a4: "Berlin & Potsdam (залежно від зони можлива доплата).",
          q5: "Чи можна скасувати або перенести візит?",
          a5: "Так. Скасування/перенесення безкоштовно за 48 годин до візиту. Якщо менше 48 годин — можлива компенсація 50% вартості. У разі неявки/неможливості потрапити до квартири — 100%. Деталі: AGB/Widerruf."
        }
      : {
          h1: "FAQ",
          q1: "Ist das remote oder vor Ort?",
          a1: "Nur Vor‑Ort (Berlin/Potsdam). Keine Fernwartung.",
          q2: "Wie läuft die Zahlung?",
          a2: "Online‑Zahlung (Stripe). Nach Zahlung erhalten Sie Bestätigung per E‑Mail und eine Rechnung/Quittung als PDF.",
          q3: "Wie lange dauert ein Termin?",
          a3: "Je nach Paket (z.B. 90 Min., 2 Std., 3 Std.). Zwischen Terminen ist ein Puffer eingeplant.",
          q4: "Welche Gebiete?",
          a4: "Berlin & Potsdam (je nach Zone ggf. mit Zuschlag).",
          q5: "Kann ich den Termin stornieren oder verschieben?",
          a5: "Ja. Stornierung/Verschiebung ist bis 48 Stunden vor dem Termin kostenlos. Innerhalb von 48 Stunden kann eine Ausfallpauschale von 50% anfallen. Bei Nichterscheinen/kein Zugang: 100%. Details: AGB/Widerruf."
        };

  return (
    <div className="grid gap-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(l, t)) }} />

      <h1 className="text-3xl font-semibold">{t.h1}</h1>

      <div className="grid gap-4">
        <div className="rounded-lg border p-4">
          <div className="font-semibold">{t.q1}</div>
          <div className="mt-2 text-zinc-700">{t.a1}</div>
        </div>

        <div className="rounded-lg border p-4">
          <div className="font-semibold">{t.q2}</div>
          <div className="mt-2 text-zinc-700">{t.a2}</div>
        </div>

        <div className="rounded-lg border p-4">
          <div className="font-semibold">{t.q3}</div>
          <div className="mt-2 text-zinc-700">{t.a3}</div>
        </div>

        <div className="rounded-lg border p-4">
          <div className="font-semibold">{t.q4}</div>
          <div className="mt-2 text-zinc-700">{t.a4}</div>
        </div>

        <div className="rounded-lg border p-4">
          <div className="font-semibold">{t.q5}</div>
          <div className="mt-2 text-zinc-700">{t.a5}</div>
        </div>
      </div>
    </div>
  );
}
