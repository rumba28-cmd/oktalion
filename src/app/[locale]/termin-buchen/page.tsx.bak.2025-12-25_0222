import type { Metadata } from "next";
import { alternatesFor, type Locale } from "@/lib/seo";
import { prisma } from "@/lib/prisma";
import { BookingWidget } from "@/components/BookingWidget";

const meta: Record<Locale, { title: string; desc: string }> = {
  de: {
    title: "Termin buchen | Paket wählen → Termin → Online bezahlen",
    desc: "Wählen Sie ein Paket, sehen Sie nur freie Zeitfenster und erhalten Sie sofort Bestätigung. Alle Preise inkl. 19% MwSt."
  },
  ru: {
    title: "Записаться | Пакет → Время → Онлайн‑оплата",
    desc: "Выберите пакет, свободный слот и оплатите онлайн. Подтверждение придёт на e‑mail. Цены включают НДС 19%."
  },
  uk: {
    title: "Записатися | Пакет → Час → Онлайн‑оплата",
    desc: "Оберіть пакет, вільний слот і оплатіть онлайн. Підтвердження прийде на e‑mail. Ціни включають ПДВ 19%."
  }
};

export async function generateMetadata({
  params
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const l = (["de", "ru", "uk"].includes(locale) ? locale : "de") as Locale;

  return {
    title: meta[l].title,
    description: meta[l].desc,
    alternates: alternatesFor("termin-buchen", l)
  };
}

export default async function Page({
  params,
  searchParams
}: {
  params: Promise<{ locale: string }>;
  searchParams?: Promise<{ success?: string; canceled?: string; order?: string; pkg?: string; packageId?: string }>;
}) {
  const { locale } = await params;
  const l = (["de", "ru", "uk"].includes(locale) ? locale : "de") as Locale;
  const sp = (await searchParams) ?? {};

  const packages = await prisma.servicePackage.findMany({
    where: { active: true },
    orderBy: [{ sortOrder: "asc" }, { code: "asc" }],
    select: {
      id: true,
      code: true,
      titleDe: true,
      titleRu: true,
      titleUk: true,
      durationMin: true,
      basePriceCents: true
    }
  });

  const h1 = l === "ru" ? "Запись на визит" : l === "uk" ? "Запис на візит" : "Termin buchen";

  const intro =
    l === "ru"
      ? "Выберите пакет и свободное время. После онлайн‑оплаты вы получите подтверждение и PDF‑счёт/квитанцию."
      : l === "uk"
      ? "Оберіть пакет і вільний час. Після онлайн‑оплати ви отримаєте підтвердження та PDF‑рахунок/квитанцію."
      : "Wählen Sie ein Paket, dann einen freien Termin. Nach der Online‑Zahlung erhalten Sie eine Bestätigung und die Rechnung/Quittung als PDF.";

  const hint =
    l === "ru"
      ? "Это выездная помощь (без удалённого доступа). Berlin/Potsdam."
      : l === "uk"
      ? "Це виїзна допомога (без віддаленого доступу). Berlin/Potsdam."
      : "Nur Vor‑Ort Hilfe (keine Fernwartung). Berlin/Potsdam.";

  const successTitle =
    l === "ru" ? "Оплата прошла успешно" : l === "uk" ? "Оплата пройшла успішно" : "Zahlung erfolgreich";
  const successText =
    l === "ru"
      ? "Спасибо! Подтверждение и PDF придут на e‑mail."
      : l === "uk"
      ? "Дякуємо! Підтвердження та PDF прийдуть на e‑mail."
      : "Vielen Dank! Bestätigung und PDF kommen per E‑Mail.";

  const canceledTitle =
    l === "ru" ? "Оплата отменена" : l === "uk" ? "Оплату скасовано" : "Zahlung abgebrochen";
  const canceledText =
    l === "ru"
      ? "Бронь не подтверждена. Вы можете выбрать другой слот и попробовать снова."
      : l === "uk"
      ? "Бронювання не підтверджено. Можна обрати інший слот і спробувати ще раз."
      : "Die Buchung ist nicht bestätigt. Bitte wählen Sie einen anderen Slot und versuchen Sie es erneut.";

  return (
    <div className="grid gap-6">
      <section className="card border-brand-100 bg-gradient-to-br from-brand-50 to-white p-6 md:p-8">
        <div className="badge-brand w-fit">
          {l === "ru" ? "Выезд • Berlin/Potsdam" : l === "uk" ? "Виїзд • Berlin/Potsdam" : "Vor Ort • Berlin/Potsdam"}
        </div>

        <h1 className="mt-3 text-3xl font-semibold">{h1}</h1>
        <p className="mt-2 max-w-3xl text-zinc-700">{intro}</p>
        <p className="mt-2 text-sm text-zinc-600">{hint}</p>
      </section>

      {sp.success ? (
        <div className="rounded-lg border border-brand-200 bg-brand-50 p-4">
          <div className="font-semibold text-brand-900">{successTitle}</div>
          <div className="mt-1 text-sm text-brand-900/90">{successText}</div>

          <div className="mt-3 flex flex-wrap gap-2">
            <a className="btn-primary" href={`/${l}/leistungen`}>
              {l === "ru" ? "К услугам" : l === "uk" ? "До послуг" : "Zu Leistungen"}
            </a>
            <a className="btn-secondary" href={`/${l}/termin-buchen`}>
              {l === "ru" ? "Записаться ещё" : l === "uk" ? "Записатися ще" : "Neuen Termin buchen"}
            </a>
          </div>
        </div>
      ) : null}

      {sp.canceled ? (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
          <div className="font-semibold text-amber-900">{canceledTitle}</div>
          <div className="mt-1 text-sm text-amber-900/90">{canceledText}</div>

          <div className="mt-3 flex flex-wrap gap-2">
            <a className="btn-primary" href={`/${l}/termin-buchen`}>
              {l === "ru" ? "Попробовать снова" : l === "uk" ? "Спробувати ще раз" : "Erneut versuchen"}
            </a>
            <a className="btn-secondary" href={`/${l}/leistungen`}>
              {l === "ru" ? "К услугам" : l === "uk" ? "До послуг" : "Zu Leistungen"}
            </a>
          </div>
        </div>
      ) : null}

      <BookingWidget locale={l as any} packages={packages as any} />
    </div>
  );
}
