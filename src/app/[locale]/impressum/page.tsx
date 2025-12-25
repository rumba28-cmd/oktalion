// src/app/[locale]/impressum/page.tsx
import type { Metadata } from "next";
import { alternatesFor, type Locale } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const l = (["de", "ru", "uk"].includes(locale) ? locale : "de") as Locale;

  return {
    title: "Impressum",
    description: "Anbieterkennzeichnung und Kontaktdaten.",
    alternates: alternatesFor("impressum", l)
  };
}

export default async function Page() {
  return (
    <div className="grid gap-6">
      <h1 className="text-3xl font-semibold">Impressum</h1>

      <div className="rounded-lg border p-4 text-zinc-800 whitespace-pre-line">
{`Angaben gemäß § 5 TMG
Digital Hilfe Oktalion
Schilfhof 13
14478 Potsdam

Vertreten durch
Herr Andriy Korshunov

Kontakt
Telefon: +49 (0) 160 964 436 97
E-Mail: info@oktalion.de

Umsatzsteuer-ID
Umsatzsteuer-Identifikationsnummer gemäß § 27 a Umsatzsteuergesetz:
DE355636551

EU-Streitschlichtung
Die Europäische Kommission stellt eine Plattform zur Online-Streitbeilegung (OS) bereit:
https://ec.europa.eu/consumers/odr/.
Unsere E-Mail-Adresse finden Sie oben im Impressum.

Verbraucherstreitbeilegung/Universalschlichtungsstelle
Wir sind nicht bereit oder verpflichtet, an Streitbeilegungsverfahren vor einer
Verbraucherschlichtungsstelle teilzunehmen.`}
      </div>
    </div>
  );
}
