"use client";

import { useEffect, useMemo, useState } from "react";

type Locale = "de" | "ru" | "uk";

function isValidEmail(v: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
}

declare global {
  interface Window {
    grecaptcha?: {
      ready: (cb: () => void) => void;
      execute: (siteKey: string, opts: { action: string }) => Promise<string>;
    };
  }
}

function loadRecaptchaV3(siteKey: string) {
  if (typeof document === "undefined") return;
  // avoid double insert
  if (document.querySelector('script[data-recaptcha="v3"]')) return;

  const s = document.createElement("script");
  s.src = `https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(siteKey)}`;
  s.async = true;
  s.defer = true;
  s.dataset.recaptcha = "v3";
  document.head.appendChild(s);
}

async function getRecaptchaToken(siteKey: string, action: string) {
  // wait for script to attach window.grecaptcha
  const maxWaitMs = 8000;
  const stepMs = 100;
  let waited = 0;

  while (!window.grecaptcha?.execute && waited < maxWaitMs) {
    await new Promise((r) => setTimeout(r, stepMs));
    waited += stepMs;
  }

  const g = window.grecaptcha;
  if (!g?.ready || !g?.execute) throw new Error("reCAPTCHA is not ready");

  return await new Promise<string>((resolve, reject) => {
    try {
      g.ready(() => {
        g.execute(siteKey, { action }).then(resolve).catch(reject);
      });
    } catch (e) {
      reject(e);
    }
  });
}

export function ContactForm({ locale }: { locale: Locale }) {
  const t = useMemo(() => {
    const dict: Record<Locale, any> = {
      de: {
        title: "Nachricht senden",
        name: "Name*",
        email: "E‑Mail*",
        phone: "Telefon (optional)",
        message: "Nachricht*",
        submit: "Senden",
        sending: "Sende…",
        ok: "Danke! Nachricht wurde gesendet.",
        err: "Bitte prüfen Sie die Eingaben."
      },
      ru: {
        title: "Написать сообщение",
        name: "Имя*",
        email: "E‑mail*",
        phone: "Телефон (необязательно)",
        message: "Сообщение*",
        submit: "Отправить",
        sending: "Отправляю…",
        ok: "Спасибо! Сообщение отправлено.",
        err: "Проверьте поля формы."
      },
      uk: {
        title: "Написати повідомлення",
        name: "Ім’я*",
        email: "E‑mail*",
        phone: "Телефон (необов’язково)",
        message: "Повідомлення*",
        submit: "Надіслати",
        sending: "Надсилаю…",
        ok: "Дякуємо! Повідомлення надіслано.",
        err: "Перевірте поля форми."
      }
    };
    return dict[locale];
  }, [locale]);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot

  const [submitting, setSubmitting] = useState(false);
  const [ok, setOk] = useState<string>("");
  const [err, setErr] = useState<string>("");

  const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || "";

  useEffect(() => {
    if (siteKey) loadRecaptchaV3(siteKey);
  }, [siteKey]);

  function validate() {
    if (name.trim().length < 2) return false;
    if (!isValidEmail(email)) return false;
    if (message.trim().length < 5) return false;
    return true;
  }

  async function submit() {
    setOk("");
    setErr("");

    if (!validate()) {
      setErr(t.err);
      return;
    }

    setSubmitting(true);

    try {
      let recaptchaToken: string | undefined = undefined;

      // If siteKey configured => require token
      if (siteKey) {
        recaptchaToken = await getRecaptchaToken(siteKey, "contact");
      }

      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          locale,
          name,
          email,
          phone: phone.trim() || undefined,
          message,
          website,
          recaptchaToken
        })
      });

      const json = await res.json().catch(() => null);
      if (!res.ok) throw new Error(json?.error || "Failed");

      setOk(t.ok);
      setName("");
      setEmail("");
      setPhone("");
      setMessage("");
      setWebsite("");
    } catch (e: any) {
      setErr(e?.message || "Failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="rounded-lg border p-4">
      <div className="text-lg font-semibold">{t.title}</div>

      {ok ? (
        <div className="mt-3 rounded-md border border-brand-200 bg-brand-50 p-3 text-sm text-brand-900">{ok}</div>
      ) : null}

      {err ? (
        <div className="mt-3 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-900">{err}</div>
      ) : null}

      <div className="mt-4 grid gap-3">
        <label className="grid gap-1 text-sm">
          {t.name}
          <input className="rounded-md border p-2" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
        </label>

        <label className="grid gap-1 text-sm">
          {t.email}
          <input className="rounded-md border p-2" value={email} onChange={(e) => setEmail(e.target.value)} type="email" inputMode="email" autoComplete="email" />
        </label>

        <label className="grid gap-1 text-sm">
          {t.phone}
          <input className="rounded-md border p-2" value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" inputMode="tel" autoComplete="tel" />
        </label>

        <label className="grid gap-1 text-sm">
          {t.message}
          <textarea className="min-h-[140px] rounded-md border p-2" value={message} onChange={(e) => setMessage(e.target.value)} />
        </label>

        {/* honeypot (hidden) */}
        <label className="hidden">
          Website
          <input value={website} onChange={(e) => setWebsite(e.target.value)} />
        </label>

        <button
          onClick={submit}
          disabled={submitting}
          className={"btn-primary w-fit " + (submitting ? "opacity-70" : "")}
        >
          {submitting ? t.sending : t.submit}
        </button>

        <div className="text-xs text-zinc-600">
          {locale === "ru"
            ? "Отправляя форму, вы соглашаетесь с обработкой данных согласно Datenschutzerklärung."
            : locale === "uk"
            ? "Надсилаючи форму, ви погоджуєтесь з обробкою даних згідно Datenschutzerklärung."
            : "Mit dem Absenden stimmen Sie der Verarbeitung gemäß Datenschutzerklärung zu."}{" "}
          <a className="underline" href={`/${locale}/datenschutz`}>Datenschutzerklärung</a>
        </div>

        {siteKey ? (
          <div className="text-[11px] text-zinc-500">
            This site is protected by reCAPTCHA and the Google{" "}
            <a className="underline" href="https://policies.google.com/privacy" target="_blank" rel="noreferrer">Privacy Policy</a>{" "}
            and{" "}
            <a className="underline" href="https://policies.google.com/terms" target="_blank" rel="noreferrer">Terms of Service</a>{" "}
            apply.
          </div>
        ) : null}
      </div>
    </div>
  );
}
