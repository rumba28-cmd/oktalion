"use client";

import Script from "next/script";
import { useEffect, useMemo, useState } from "react";

type Consent = "unknown" | "accepted" | "declined";

const KEY = "oktalion_cookie_consent_v1";

function readConsent(): Consent {
  if (typeof window === "undefined") return "unknown";
  const v = window.localStorage.getItem(KEY);
  if (v === "accepted" || v === "declined") return v;
  return "unknown";
}

function currentLocale() {
  if (typeof document === "undefined") return "de";
  const lang = document.documentElement.lang || "de";
  return ["de", "ru", "uk"].includes(lang) ? lang : "de";
}

export function CookieBanner() {
  const [consent, setConsent] = useState<Consent>("unknown");

  useEffect(() => {
    setConsent(readConsent());
  }, []);

  const gaId = useMemo(() => process.env.NEXT_PUBLIC_GA_ID, []);

  function accept() {
    window.localStorage.setItem(KEY, "accepted");
    setConsent("accepted");
  }

  function decline() {
    window.localStorage.setItem(KEY, "declined");
    setConsent("declined");
  }

  const showBanner = consent === "unknown";
  const locale = currentLocale();

  return (
    <>
      {consent === "accepted" && gaId ? (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" />
          <Script id="ga-init" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${gaId}', { anonymize_ip: true });
            `}
          </Script>
        </>
      ) : null}

      {showBanner ? (
        <div className="fixed inset-x-0 bottom-0 z-50 border-t bg-white">
          <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-4 md:flex-row md:items-center md:justify-between">
            <div className="text-sm text-zinc-800">
              Wir verwenden Google Analytics nur nach Ihrer Zustimmung. Details in der{" "}
              <a className="underline" href={`/${locale}/datenschutz`}>
                Datenschutzerklärung
              </a>
              .
            </div>
            <div className="flex gap-2">
              <button className="rounded-md border px-3 py-2 text-sm" onClick={decline}>
                Ablehnen
              </button>
              <button className="rounded-md bg-zinc-900 px-3 py-2 text-sm text-white" onClick={accept}>
                Akzeptieren
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}