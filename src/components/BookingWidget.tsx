"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { IconCalendar, IconMapPin, IconPackage, IconUser } from "@/components/UiIcons";

type Locale = "de" | "ru" | "uk";

type Pkg = {
  id: string;
  code: string;
  titleDe: string;
  titleRu?: string | null;
  titleUk?: string | null;
  durationMin: number;
  basePriceCents: number;
};

type Slot = { start: string; startIso: string; endIso: string };

type QuoteResponse = {
  package: { id: string; code: string; titleDe: string; durationMin: number };
  widerrufNeeded: boolean;
  pricing: {
    subtotalCents: number;
    surchargeRows: Array<{ code: string; title: string; kind: "fixed" | "percent"; value: number; amountCents: number }>;
    surchargeCents: number;
    totalCents: number;
  };
};

function todayYmd() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function eur(cents: number) {
  return `${(cents / 100).toFixed(2)} €`;
}

function isValidEmail(v: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
}

function normalizePhone(v: string) {
  let x = (v || "").trim();

  // keep digits and '+', remove everything else (spaces, brackets, dashes)
  x = x.replace(/[^\d+]/g, "");

  // allow only one '+' at start
  x = x.replace(/(?!^)\+/g, "");

  // convert 00.. to +..
  if (x.startsWith("00")) x = "+" + x.slice(2);

  return x;
}

function isValidPhone(v: string) {
  const n = normalizePhone(v);
  const digits = n.replace(/\D/g, "");
  return digits.length >= 7; // minimal sanity check
}


function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function Step({
  idx,
  title,
  state,
  icon
}: {
  idx: number;
  title: string;
  state: "todo" | "active" | "done";
  icon: ReactNode;
}) {
  const circle =
    state === "done"
      ? "bg-brand-800 text-white"
      : state === "active"
      ? "bg-brand-50 text-brand-900 border border-brand-200"
      : "bg-white text-zinc-600 border border-zinc-200";

  const text =
    state === "active" ? "text-brand-900" : state === "done" ? "text-zinc-900" : "text-zinc-600";

  return (
    <div className="flex items-center gap-3">
      <div className={cx("flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold", circle)}>
        {idx}
      </div>
      <div className="flex items-center gap-2">
        <span className={cx("text-zinc-500", state !== "todo" && "text-brand-800")}>{icon}</span>
        <div className={cx("text-sm font-semibold", text)}>{title}</div>
      </div>
    </div>
  );
}

export function BookingWidget({ packages, locale }: { packages: Pkg[]; locale: Locale }) {
  const t = useMemo(() => {
    const copy: Record<Locale, any> = {
      de: {
        step1: "Paket",
        step2: "Termin",
        step3: "Kontaktdaten",
        section1: "1) Paket wählen",
        section2: "2) Termin wählen",
        section3: "3) Ihre Daten",
        pkg: "Paket",
        zone: "Zone",
        zoneBerlin: "Berlin (+ Zuschlag)",
        zonePotsdam: "Potsdam",
        extra30: "Extra 30 Minuten (+ Zuschlag)",
        date: "Datum",
        time: "Uhrzeit",
        noSlots: "Keine freien Slots für dieses Datum.",
        loadingSlots: "Lade freie Zeiten…",
        customerName: "Name*",
        phone: "Telefon*",
        email: "E‑Mail*",
        addressTitle: "Adresse",
        street: "Straße*",
        houseNumber: "Hausnummer*",
        postalCode: "PLZ*",
        city: "Stadt*",
        floorElevator: "Etage / Aufzug (optional)",
        doorCode: "Türcode (optional)",
        problemTitle: "Worum geht’s?",
        problemText: "Kurzbeschreibung*",
        problemHint: "Beispiel: WhatsApp einrichten, WLAN verbinden, Drucker druckt nicht…",
        deviceType: "Gerät (Typ)*",
        deviceModel: "Modell (optional)",
        privacyPrefix: "Ich habe die ",
        privacyLink: "Datenschutzerklärung",
        privacySuffix: " gelesen und akzeptiere sie.*",
        security:
          "Ich verstehe: Der Techniker fragt niemals nach PIN/Bankpasswörtern. Sensible Eingaben mache ich immer selbst.*",
        agbPrefix: "Ich habe die ",
        agbLink: "AGB/Widerruf",
        agbSuffix: " gelesen und akzeptiere sie.*",
        errAgb: "Bitte AGB/Widerruf akzeptieren",
        submit: "Weiter zur Zahlung (Stripe)",
        submitting: "Weiter…",
        summaryTitle: "Zusammenfassung",
        summaryHint: "Preis inkl. 19% MwSt. Zuschläge werden automatisch berechnet.",
        cancelHint: "Storno: bis 48 Std. vorher kostenlos. Details in",
        summaryPickTime: "Bitte zuerst Datum und Uhrzeit wählen.",
        subtotal: "Paket",
        surcharges: "Zuschläge",
        total: "Gesamt",
        required: "Pflichtfeld",
        errEmail: "Bitte gültige E‑Mail eingeben",
        errPhone: "Bitte Telefonnummer eingeben",
        errTime: "Bitte eine Uhrzeit auswählen",
        errPrivacy: "Bitte Datenschutz akzeptieren",
        errSecurity: "Bitte Sicherheits-Hinweis bestätigen",
        placeholders: {
          customerName: "Vorname Nachname",
          phone: "+49 …",
          email: "name@example.com",
          street: "z.B. Hauptstraße",
          houseNumber: "z.B. 12A",
          postalCode: "z.B. 10115",
          cityBerlin: "Berlin",
          cityPotsdam: "Potsdam",
          floorElevator: "z.B. 3. OG, Aufzug ja/nein",
          doorCode: "z.B. Klingel: Müller / Code: …",
          deviceType: "z.B. iPhone / Android / Router / PC / Smart TV",
          deviceModel: "z.B. iPhone 13"
        }
      },

      ru: {
        step1: "Пакет",
        step2: "Время",
        step3: "Контакты",
        section1: "1) Выберите пакет",
        section2: "2) Выберите время",
        section3: "3) Контакт и адрес",
        pkg: "Пакет",
        zone: "Зона",
        zoneBerlin: "Берлин (+ доплата)",
        zonePotsdam: "Потсдам",
        extra30: "Плюс 30 минут (+ доплата)",
        date: "Дата",
        time: "Время",
        noSlots: "На эту дату свободных слотов нет.",
        loadingSlots: "Загружаем свободные слоты…",
        customerName: "Имя и фамилия*",
        phone: "Телефон*",
        email: "E‑mail*",
        addressTitle: "Адрес визита",
        street: "Улица*",
        houseNumber: "Дом*",
        postalCode: "Индекс*",
        city: "Город*",
        floorElevator: "Этаж / лифт (необязательно)",
        doorCode: "Код двери (необязательно)",
        problemTitle: "Что нужно сделать?",
        problemText: "Краткое описание*",
        problemHint: "Например: настроить WhatsApp, подключить Wi‑Fi, не печатает принтер…",
        deviceType: "Устройство (тип)*",
        deviceModel: "Модель (необязательно)",
        privacyPrefix: "Я прочитал(а) и принимаю ",
        privacyLink: "политику конфиденциальности",
        privacySuffix: ".*",
        security:
          "Я понимаю: мастер никогда не попросит PIN/пароли от банка. Ввод чувствительных данных делаю только я.*",
        agbPrefix: "Я прочитал(а) ",
        agbLink: "AGB/Widerruf",
        agbSuffix: " и принимаю условия.*",
        errAgb: "Пожалуйста, подтвердите AGB/Widerruf",
        submit: "Перейти к оплате (Stripe)",
        submitting: "Далее…",
        summaryTitle: "Итог",
        summaryHint: "Цена включает НДС 19%. Доплаты считаются автоматически.",
        cancelHint: "Отмена/перенос: бесплатно за 48 часов. Подробности в",
        summaryPickTime: "Сначала выберите дату и время.",
        subtotal: "Пакет",
        surcharges: "Доплаты",
        total: "Итого",
        required: "Обязательное поле",
        errEmail: "Введите корректный e‑mail",
        errPhone: "Введите телефон",
        errTime: "Выберите время",
        errPrivacy: "Нужно принять политику конфиденциальности",
        errSecurity: "Нужно подтвердить правило безопасности",
        placeholders: {
          customerName: "Имя Фамилия",
          phone: "+49 …",
          email: "name@example.com",
          street: "Напр. Hauptstraße",
          houseNumber: "Напр. 12A",
          postalCode: "Напр. 10115",
          cityBerlin: "Berlin",
          cityPotsdam: "Potsdam",
          floorElevator: "Напр. 3 этаж, лифт да/нет",
          doorCode: "Напр. звонок: Müller / код: …",
          deviceType: "Напр. iPhone / Android / Router / PC / Smart TV",
          deviceModel: "Напр. iPhone 13"
        }
      },

      uk: {
        step1: "Пакет",
        step2: "Час",
        step3: "Контакти",
        section1: "1) Оберіть пакет",
        section2: "2) Оберіть час",
        section3: "3) Контакти та адреса",
        pkg: "Пакет",
        zone: "Зона",
        zoneBerlin: "Берлін (+ доплата)",
        zonePotsdam: "Потсдам",
        extra30: "Плюс 30 хвилин (+ доплата)",
        date: "Дата",
        time: "Час",
        noSlots: "На цю дату немає вільних слотів.",
        loadingSlots: "Завантажуємо вільні слоти…",
        customerName: "Ім’я та прізвище*",
        phone: "Телефон*",
        email: "E‑mail*",
        addressTitle: "Адреса візиту",
        street: "Вулиця*",
        houseNumber: "Будинок*",
        postalCode: "Індекс*",
        city: "Місто*",
        floorElevator: "Поверх / ліфт (необов’язково)",
        doorCode: "Код дверей (необов’язково)",
        problemTitle: "Що потрібно зробити?",
        problemText: "Короткий опис*",
        problemHint: "Наприклад: налаштувати WhatsApp, підключити Wi‑Fi, принтер не друкує…",
        deviceType: "Пристрій (тип)*",
        deviceModel: "Модель (необов’язково)",
        privacyPrefix: "Я прочитав(ла) і приймаю ",
        privacyLink: "політику конфіденційності",
        privacySuffix: ".*",
        security:
          "Я розумію: майстер ніколи не просить PIN/банківські паролі. Чутливі дані вводжу лише я.*",
        agbPrefix: "Я прочитав(ла) ",
        agbLink: "AGB/Widerruf",
        agbSuffix: " і приймаю умови.*",
        errAgb: "Будь ласка, підтвердіть AGB/Widerruf",
        submit: "Перейти до оплати (Stripe)",
        submitting: "Далі…",
        summaryTitle: "Підсумок",
        summaryHint: "Ціна включає ПДВ 19%. Доплати рахуються автоматично.",
        cancelHint: "Скасування/перенесення: безкоштовно за 48 годин. Деталі в",
        summaryPickTime: "Спочатку оберіть дату та час.",
        subtotal: "Пакет",
        surcharges: "Доплати",
        total: "Разом",
        required: "Обов’язкове поле",
        errEmail: "Введіть коректний e‑mail",
        errPhone: "Введіть телефон",
        errTime: "Оберіть час",
        errPrivacy: "Потрібно прийняти політику конфіденційності",
        errSecurity: "Потрібно підтвердити правило безпеки",
        placeholders: {
          customerName: "Ім’я Прізвище",
          phone: "+49 …",
          email: "name@example.com",
          street: "Напр. Hauptstraße",
          houseNumber: "Напр. 12A",
          postalCode: "Напр. 10115",
          cityBerlin: "Berlin",
          cityPotsdam: "Potsdam",
          floorElevator: "Напр. 3 поверх, ліфт так/ні",
          doorCode: "Напр. дзвінок: Müller / код: …",
          deviceType: "Напр. iPhone / Android / Router / PC / Smart TV",
          deviceModel: "Напр. iPhone 13"
        }
      }
    };

    return copy[locale] ?? copy.de;
  }, [locale]);

  // state
  const [packageId, setPackageId] = useState(packages[0]?.id ?? "");
  const [zone, setZone] = useState<"BERLIN" | "POTSDAM">("BERLIN");
  const [date, setDate] = useState(todayYmd());
  const [slots, setSlots] = useState<Slot[]>([]);
  const [time, setTime] = useState<string>("");

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");

  const [street, setStreet] = useState("");
  const [houseNumber, setHouseNumber] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [city, setCity] = useState(zone === "POTSDAM" ? "Potsdam" : "Berlin");

  const [floorElevator, setFloorElevator] = useState("");
  const [doorCode, setDoorCode] = useState("");

  const [problemText, setProblemText] = useState("");
  const [deviceType, setDeviceType] = useState("iPhone");
  const [deviceModel, setDeviceModel] = useState("");

  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [securityAccepted, setSecurityAccepted] = useState(false);
  const [agbAccepted, setAgbAccepted] = useState(false);
  const [extra30, setExtra30] = useState(false);

  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string>("");

  const [fieldErr, setFieldErr] = useState<Record<string, string>>({});

  // quote (summary)
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [quote, setQuote] = useState<QuoteResponse | null>(null);

  const selectedPkg = useMemo(() => packages.find((p) => p.id === packageId), [packages, packageId]);

  function pkgTitle(p: Pkg | undefined) {
    if (!p) return "";
    if (locale === "ru" && p.titleRu) return p.titleRu;
    if (locale === "uk" && p.titleUk) return p.titleUk;
    return p.titleDe;
  }

  // preselect package from URL: ?pkg=A or ?packageId=...
  useEffect(() => {
    try {
      const sp = new URLSearchParams(window.location.search);
      const byId = sp.get("packageId");
      if (byId) {
        const m = packages.find((p) => p.id === byId);
        if (m) setPackageId(m.id);
        return;
      }
      const byCode = sp.get("pkg");
      if (byCode) {
        const code = byCode.trim().toUpperCase();
        const m = packages.find((p) => p.code.toUpperCase() === code);
        if (m) setPackageId(m.id);
      }
    } catch {
      // ignore
    }
  }, [packages]);

  useEffect(() => {
    setCity(zone === "POTSDAM" ? "Potsdam" : "Berlin");
  }, [zone]);

  useEffect(() => {
    async function load() {
      if (!packageId || !date) return;

      setLoadingSlots(true);
      setError("");
      setTime("");
      setQuote(null);

      try {
        const res = await fetch(`/api/availability?date=${date}&zone=${zone}&packageId=${packageId}`);
        const json = await res.json();
        if (!res.ok) throw new Error(json?.error || "Failed to load slots");
        setSlots(json.slots || []);
      } catch (e: any) {
        setSlots([]);
        setError(e.message);
      } finally {
        setLoadingSlots(false);
      }
    }
    load();
  }, [packageId, date, zone]);

  useEffect(() => {
    async function loadQuote() {
      if (!packageId || !date || !time) {
        setQuote(null);
        return;
      }

      setQuoteLoading(true);
      try {
        const res = await fetch("/api/quote", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ packageId, zone, date, time, extra30 })
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json?.error || "Quote failed");
        setQuote(json);
      } catch {
        setQuote(null);
      } finally {
        setQuoteLoading(false);
      }
    }
    loadQuote();
  }, [packageId, zone, date, time, extra30]);

  function focusFirstError(e: Record<string, string>) {
    const order = [
      "time",
      "customerName",
      "phone",
      "email",
      "street",
      "houseNumber",
      "postalCode",
      "city",
      "problemText",
      "privacyAccepted",
      "securityAccepted",
      "agbAccepted"
    ];
    const first = order.find((k) => e[k]);
    if (!first) return;

    const el = document.getElementById(`f_${first}`);
    if (el && "focus" in el) (el as any).focus();
  }

  function validate(): boolean {
    const e: Record<string, string> = {};

    if (!time) e.time = t.errTime;

    if (!customerName.trim()) e.customerName = t.required;
    if (!isValidPhone(phone)) e.phone = t.errPhone;
    if (!email.trim() || !isValidEmail(email)) e.email = t.errEmail;

    if (!street.trim()) e.street = t.required;
    if (!houseNumber.trim()) e.houseNumber = t.required;
    if (!postalCode.trim()) e.postalCode = t.required;
    if (!city.trim()) e.city = t.required;

    if (!problemText.trim() || problemText.trim().length < 5) e.problemText = t.required;

    if (!privacyAccepted) e.privacyAccepted = t.errPrivacy;
    if (!securityAccepted) e.securityAccepted = t.errSecurity;
    if (!agbAccepted) e.agbAccepted = t.errAgb;

    setFieldErr(e);
    if (Object.keys(e).length) focusFirstError(e);
    return Object.keys(e).length === 0;
  }

  async function submit() {
    setError("");
    if (!validate()) return;

    setSubmitting(true);

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          locale,

          packageId,
          zone,
          date,
          time,

          customerName,
          phone,
          email,

          street,
          houseNumber,
          postalCode,
          city,

          floorElevator: floorElevator || undefined,
          doorCode: doorCode || undefined,

          problemText,
          deviceType,
          deviceModel: deviceModel || undefined,

          privacyAccepted,
          securityAccepted,
          agbAccepted,

          extra30
        })
      });

      const json = await res.json().catch(() => null);

      if (!res.ok) {
        const fe = json?.details?.fieldErrors;

        // If server returned zod fieldErrors -> highlight fields
        if (res.status === 400 && fe && typeof fe === "object") {
          const mapped: Record<string, string> = {};
          for (const [k, v] of Object.entries(fe)) {
            if (Array.isArray(v) && v[0]) mapped[k] = String(v[0]);
          }
          setFieldErr(mapped);
          if (Object.keys(mapped).length) focusFirstError(mapped);

          setError(
            locale === "ru"
              ? "Проверьте поля формы."
              : locale === "uk"
              ? "Перевірте поля форми."
              : "Bitte prüfen Sie die Felder."
          );
          return;
        }

        throw new Error(json?.error || "Checkout failed");
      }

      if (!json?.checkoutUrl) throw new Error("Missing checkoutUrl");

      window.location.href = json.checkoutUrl;
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSubmitting(false);
    }
  }

  const stepState = useMemo(() => {
    // 1: package always exists, so current depends on selecting time and then filling contact data
    const hasTime = !!time;
    const hasContact = !!customerName && !!phone && !!email;

    const s1: "todo" | "active" | "done" = hasTime ? "done" : "active";
    const s2: "todo" | "active" | "done" = hasTime ? (hasContact ? "done" : "active") : "todo";
    const s3: "todo" | "active" | "done" = hasTime ? (hasContact ? "active" : "todo") : "todo";

    return { s1, s2, s3 };
  }, [time, customerName, phone, email]);

  return (
    <div className="grid gap-6">
      {/* Stepper */}
      <div className="card border-brand-100 bg-white p-4 md:p-5">
        <div className="grid gap-3 md:grid-cols-3">
          <Step idx={1} title={t.step1} state={stepState.s1} icon={<IconPackage />} />
          <Step idx={2} title={t.step2} state={stepState.s2} icon={<IconCalendar />} />
          <Step idx={3} title={t.step3} state={stepState.s3} icon={<IconUser />} />
        </div>
      </div>

      {/* Main layout */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="grid gap-6 lg:col-span-2">
          {error ? (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-900">
              {error}
            </div>
          ) : null}

          {/* 1) package */}
          <div className="card p-4 md:p-5">
            <h2 className="text-lg font-semibold">{t.section1}</h2>

            <div className="mt-4 grid gap-3">
              <label className="grid min-w-0 gap-1 text-sm">
                {t.pkg}
                <select
                  className="w-full rounded-md border p-2"
                  value={packageId}
                  onChange={(e) => setPackageId(e.target.value)}
                >
                  {packages.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.code} — {pkgTitle(p)} — {eur(p.basePriceCents)}
                    </option>
                  ))}
                </select>
              </label>

              <label className="grid min-w-0 gap-1 text-sm">
                {t.zone}
                <select className="w-full rounded-md border p-2" value={zone} onChange={(e) => setZone(e.target.value as any)}>
                  <option value="BERLIN">{t.zoneBerlin}</option>
                  <option value="POTSDAM">{t.zonePotsdam}</option>
                </select>
              </label>
            </div>

            <label className="mt-3 flex items-center gap-2 text-sm">
              <input type="checkbox" checked={extra30} onChange={(e) => setExtra30(e.target.checked)} />
              {t.extra30}
            </label>
          </div>

          {/* 2) date/time */}
          <div className="card p-4 md:p-5">
            <h2 className="text-lg font-semibold">{t.section2}</h2>

            <div className="mt-4 grid gap-3 md:grid-cols-2">
              <label className="grid gap-1 text-sm">
                {t.date}
                <input
                  className="rounded-md border p-2"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </label>

              <label className="grid gap-1 text-sm">
                {t.time}
                <select
                  id="f_time"
                  className={cx("rounded-md border p-2", fieldErr.time && "border-red-300")}
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  disabled={loadingSlots}
                >
                  <option value="">{loadingSlots ? t.loadingSlots : "—"}</option>
                  {slots.map((s) => (
                    <option key={s.start} value={s.start}>
                      {s.start}
                    </option>
                  ))}
                </select>

                {fieldErr.time ? <div className="text-xs text-red-700">{fieldErr.time}</div> : null}
                {!loadingSlots && slots.length === 0 ? (
                  <div className="text-xs text-zinc-600">{t.noSlots}</div>
                ) : null}
              </label>
            </div>
          </div>

          {/* 3) contact/address */}
          <div className="card p-4 md:p-5">
            <h2 className="text-lg font-semibold">{t.section3}</h2>

            <div className="mt-4 grid gap-3 md:grid-cols-2">
              <label className="grid gap-1 text-sm md:col-span-1">
                {t.customerName}
                <input
                  id="f_customerName"
                  autoComplete="name"
                  className={cx("rounded-md border p-2", fieldErr.customerName && "border-red-300")}
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder={t.placeholders.customerName}
                />
                {fieldErr.customerName ? <div className="text-xs text-red-700">{fieldErr.customerName}</div> : null}
              </label>

              <label className="grid gap-1 text-sm md:col-span-1">
                {t.phone}
                <input
                  id="f_phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  className={cx("rounded-md border p-2", fieldErr.phone && "border-red-300")}
                  value={phone}
                  onChange={(e) => setPhone(normalizePhone(e.target.value))}
                  placeholder={t.placeholders.phone}
                />
                {fieldErr.phone ? <div className="text-xs text-red-700">{fieldErr.phone}</div> : null}
              </label>

              <label className="grid gap-1 text-sm md:col-span-2">
                {t.email}
                <input
                  id="f_email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  className={cx("rounded-md border p-2", fieldErr.email && "border-red-300")}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.placeholders.email}
                />
                {fieldErr.email ? <div className="text-xs text-red-700">{fieldErr.email}</div> : null}
              </label>
            </div>

            <div className="mt-5 text-sm font-semibold">{t.addressTitle}</div>

            <div className="mt-3 grid gap-3 md:grid-cols-2">
              <label className="grid gap-1 text-sm">
                {t.street}
                <input
                  id="f_street"
                  autoComplete="address-line1"
                  className={cx("rounded-md border p-2", fieldErr.street && "border-red-300")}
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  placeholder={t.placeholders.street}
                />
                {fieldErr.street ? <div className="text-xs text-red-700">{fieldErr.street}</div> : null}
              </label>

              <label className="grid gap-1 text-sm">
                {t.houseNumber}
                <input
                  id="f_houseNumber"
                  autoComplete="address-line2"
                  className={cx("rounded-md border p-2", fieldErr.houseNumber && "border-red-300")}
                  value={houseNumber}
                  onChange={(e) => setHouseNumber(e.target.value)}
                  placeholder={t.placeholders.houseNumber}
                />
                {fieldErr.houseNumber ? <div className="text-xs text-red-700">{fieldErr.houseNumber}</div> : null}
              </label>

              <label className="grid gap-1 text-sm">
                {t.postalCode}
                <input
                  id="f_postalCode"
                  autoComplete="postal-code"
                  className={cx("rounded-md border p-2", fieldErr.postalCode && "border-red-300")}
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder={t.placeholders.postalCode}
                />
                {fieldErr.postalCode ? <div className="text-xs text-red-700">{fieldErr.postalCode}</div> : null}
              </label>

              <label className="grid gap-1 text-sm">
                {t.city}
                <input
                  id="f_city"
                  autoComplete="address-level2"
                  className={cx("rounded-md border p-2", fieldErr.city && "border-red-300")}
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder={zone === "POTSDAM" ? t.placeholders.cityPotsdam : t.placeholders.cityBerlin}
                />
                {fieldErr.city ? <div className="text-xs text-red-700">{fieldErr.city}</div> : null}
              </label>

              <label className="grid gap-1 text-sm md:col-span-2">
                {t.floorElevator}
                <input
                  className="rounded-md border p-2"
                  value={floorElevator}
                  onChange={(e) => setFloorElevator(e.target.value)}
                  placeholder={t.placeholders.floorElevator}
                />
              </label>

              <label className="grid gap-1 text-sm md:col-span-2">
                {t.doorCode}
                <input
                  className="rounded-md border p-2"
                  value={doorCode}
                  onChange={(e) => setDoorCode(e.target.value)}
                  placeholder={t.placeholders.doorCode}
                />
              </label>
            </div>

            <div className="mt-5 text-sm font-semibold">{t.problemTitle}</div>

            <label className="mt-3 grid gap-1 text-sm">
              {t.problemText}
              <textarea
                id="f_problemText"
                className={cx("min-h-[110px] rounded-md border p-2", fieldErr.problemText && "border-red-300")}
                value={problemText}
                onChange={(e) => setProblemText(e.target.value)}
              />
              <div className="text-xs text-zinc-600">{t.problemHint}</div>
              {fieldErr.problemText ? <div className="text-xs text-red-700">{fieldErr.problemText}</div> : null}
            </label>

            <div className="mt-3 grid gap-3 md:grid-cols-2">
              <label className="grid gap-1 text-sm">
                {t.deviceType}
                <input
                  className="rounded-md border p-2"
                  value={deviceType}
                  onChange={(e) => setDeviceType(e.target.value)}
                  placeholder={t.placeholders.deviceType}
                />
              </label>

              <label className="grid gap-1 text-sm">
                {t.deviceModel}
                <input
                  className="rounded-md border p-2"
                  value={deviceModel}
                  onChange={(e) => setDeviceModel(e.target.value)}
                  placeholder={t.placeholders.deviceModel}
                />
              </label>
            </div>

            <div className="mt-5 grid gap-2 text-sm">
              <label className="flex items-start gap-2">
                <input
                  id="f_privacyAccepted"
                  className="mt-1"
                  type="checkbox"
                  checked={privacyAccepted}
                  onChange={(e) => setPrivacyAccepted(e.target.checked)}
                />
                <span>
                  {t.privacyPrefix}
                  <a className="underline" href={`/${locale}/datenschutz`}>{t.privacyLink}</a>
                  {t.privacySuffix}
                </span>
              </label>
              {fieldErr.privacyAccepted ? <div className="text-xs text-red-700">{fieldErr.privacyAccepted}</div> : null}

              <label className="flex items-start gap-2">
                <input
                  id="f_securityAccepted"
                  className="mt-1"
                  type="checkbox"
                  checked={securityAccepted}
                  onChange={(e) => setSecurityAccepted(e.target.checked)}
                />
                <span>{t.security}</span>
              </label>
              {fieldErr.securityAccepted ? <div className="text-xs text-red-700">{fieldErr.securityAccepted}</div> : null}
              <label className="flex items-start gap-2">
                <input
                  id="f_agbAccepted"
                  className="mt-1"
                  type="checkbox"
                  checked={agbAccepted}
                  onChange={(e) => setAgbAccepted(e.target.checked)}
                />
                <span>
                  {t.agbPrefix}
                  <a className="underline" href={`/${locale}/agb-widerruf`}>{t.agbLink}</a>
                  {t.agbSuffix}
                </span>
              </label>
              {fieldErr.agbAccepted ? <div className="text-xs text-red-700">{fieldErr.agbAccepted}</div> : null}

            </div>

            <button
              disabled={submitting}
              onClick={submit}
              className={cx("mt-5 w-full md:w-auto", "btn-primary", submitting && "opacity-70")}
            >
              {submitting ? t.submitting : t.submit}
            </button>
          </div>
        </div>

        {/* Summary */}
        <aside className="card-soft h-fit p-4 lg:sticky lg:top-24">
          <div className="text-lg font-semibold">{t.summaryTitle}</div>
          <div className="mt-1 text-xs text-zinc-600">{t.summaryHint}</div>
          <div className="mt-1 text-xs text-zinc-600">
            {t.cancelHint}{" "}
            <a className="underline" href={`/${locale}/agb-widerruf`}>AGB/Widerruf</a>.
          </div>

          <div className="mt-4 grid gap-2 text-sm">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2 text-zinc-700"><IconPackage />{t.pkg}</div>
              <div className="text-right font-semibold">
                {selectedPkg ? `${selectedPkg.code} — ${pkgTitle(selectedPkg)}` : "—"}
              </div>
            </div>

            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2 text-zinc-700">
                <IconCalendar />
                <span>{t.date} / {t.time}</span>
              </div>
              <div className="text-right font-semibold">{date && time ? `${date} ${time}` : "—"}</div>
            </div>

            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2 text-zinc-700"><IconMapPin />{t.zone}</div>
              <div className="text-right font-semibold">{zone === "POTSDAM" ? t.zonePotsdam : t.zoneBerlin}</div>
            </div>

            <div className="mt-2 border-t pt-3">
              {!time ? (
                <div className="text-sm text-zinc-600">{t.summaryPickTime}</div>
              ) : quoteLoading ? (
                <div className="text-sm text-zinc-600">…</div>
              ) : quote ? (
                <div className="grid gap-2">
                  <div className="flex items-center justify-between gap-3">
                    <div className="text-zinc-700">{t.subtotal}</div>
                    <div className="font-semibold">{eur(quote.pricing.subtotalCents)}</div>
                  </div>

                  <div className="grid gap-1">
                    <div className="text-zinc-700">{t.surcharges}</div>
                    {quote.pricing.surchargeRows.length === 0 ? (
                      <div className="text-xs text-zinc-500">—</div>
                    ) : (
                      <ul className="grid gap-1 text-xs text-zinc-700">
                        {quote.pricing.surchargeRows.map((s) => (
                          <li key={s.code} className="flex items-center justify-between gap-3">
                            <span>{s.title}</span>
                            <span className="font-semibold">{eur(s.amountCents)}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-3 border-t pt-2">
                    <div className="text-zinc-900">{t.total}</div>
                    <div className="text-lg font-semibold">{eur(quote.pricing.totalCents)}</div>
                  </div>
                </div>
              ) : (
                <div className="text-sm text-zinc-600">—</div>
              )}
            </div>

            <div className="mt-3 rounded-lg border border-brand-200 bg-white p-3 text-xs text-zinc-700">
              <div className="font-semibold text-brand-900">Sicherheit</div>
              <div className="mt-1">
                {locale === "ru"
                  ? "Мы не просим PIN/пароли от банка. Чувствительные данные вводите только вы."
                  : locale === "uk"
                  ? "Ми не просимо PIN/банківські паролі. Чутливі дані вводите лише ви."
                  : "Wir fragen niemals nach PIN/Bankpasswörtern. Sensible Eingaben machen Sie immer selbst."}
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
