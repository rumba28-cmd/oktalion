import type { Metadata } from "next";
import { alternatesFor, type Locale } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const l = (["de", "ru", "uk"].includes(locale) ? locale : "de") as Locale;

  return {
    title: "AGB & Widerruf",
    description: "Allgemeine Geschäftsbedingungen, Stornierung und Widerrufsbelehrung.",
    alternates: alternatesFor("agb-widerruf", l)
  };
}

export default function Page() {
  return (
    <div className="grid gap-6">
      <h1 className="text-3xl font-semibold">AGB & Widerrufsbelehrung</h1>

      <div className="grid gap-6 rounded-lg border p-4 text-zinc-800">
        <section className="grid gap-2">
          <h2 className="text-lg font-semibold">1. Geltungsbereich</h2>
          <p className="text-zinc-700">
            Diese Allgemeinen Geschäftsbedingungen (AGB) gelten für die Buchung und Durchführung von Vor‑Ort‑Dienstleistungen („Hausbesuch“)
            durch Digital Hilfe Oktalion (nachfolgend „Anbieter“) gegenüber Verbraucherinnen/Verbrauchern und Unternehmern
            (nachfolgend „Kunde“), soweit nicht ausdrücklich etwas anderes vereinbart wurde.
          </p>
          <p className="text-zinc-700">
            Leistungsgebiet: Berlin und Potsdam (je nach gewählter Zone; ggf. Zuschläge).
          </p>
        </section>

        <section className="grid gap-2">
          <h2 className="text-lg font-semibold">2. Leistungen / Leistungsgrenzen</h2>
          <div className="text-zinc-700 grid gap-2">
            <p>
              Der Anbieter erbringt technische Hilfe und Schulung vor Ort, z. B. zu Smartphone, Tablet, Computer, WLAN/Router, Drucker,
              Smart‑TV, Apps sowie grundlegenden Sicherheits‑/Bedienungsfragen.
            </p>
            <p>
              Keine Leistungen im Sinne von Pflege/Betreuung, keine medizinische Behandlung, keine Rechts‑ oder Finanzberatung.
              Es erfolgt keine Fernwartung (kein Remote‑Zugriff).
            </p>
            <p>
              Der Anbieter kann Aufträge ablehnen oder abbrechen, wenn die Durchführung unzumutbar ist (z. B. Sicherheitsrisiken,
              unklare Rechtslage, illegale Zwecke, aggressive Situation). Bereits gezahlte Beträge werden in solchen Fällen – soweit angemessen –
              anteilig erstattet.
            </p>
          </div>
        </section>

        <section className="grid gap-2">
          <h2 className="text-lg font-semibold">3. Vertragsschluss, Termin und Buchungsprozess</h2>
          <div className="text-zinc-700 grid gap-2">
            <p>
              Die Buchung erfolgt online: Paket auswählen → freien Termin wählen → Kontaktdaten/Adresse eingeben → online bezahlen.
            </p>
            <p>
              Ein Termin ist erst nach erfolgreicher Zahlung verbindlich bestätigt. Nach Zahlung erhält der Kunde eine Buchungsbestätigung per E‑Mail.
            </p>
            <p>Zwischen Terminen kann ein organisatorischer Puffer eingeplant sein.</p>
          </div>
        </section>

        <section className="grid gap-2">
          <h2 className="text-lg font-semibold">4. Preise, Zuschläge, Zahlungsabwicklung</h2>
          <div className="text-zinc-700 grid gap-2">
            <p>
              Alle Preise sind Endpreise inklusive gesetzlicher Umsatzsteuer (derzeit 19% MwSt.), sofern nicht anders ausgewiesen.
            </p>
            <p>
              Zuschläge (z. B. je nach Zone, Wochenende oder Zusatzzeit) werden im Buchungsprozess transparent angezeigt und in den Gesamtpreis eingerechnet.
            </p>
            <p>
              Die Zahlung erfolgt über den Zahlungsdienstleister Stripe. Der Anbieter speichert keine vollständigen Zahlungs-/Kartendaten.
            </p>
          </div>
        </section>

        <section className="grid gap-2">
          <h2 className="text-lg font-semibold">5. Pflichten des Kunden / Mitwirkung</h2>
          <div className="text-zinc-700 grid gap-2">
            <p>
              Der Kunde stellt sicher, dass der Anbieter Zugang zum Einsatzort und zu den betroffenen Geräten erhält (z. B. WLAN‑Passwort,
              Gerätezugang), soweit dies für die Leistung erforderlich ist.
            </p>
            <p>
              Der Kunde ist verpflichtet, sensible Eingaben (z. B. Apple‑ID/Google‑Passwort, PIN/TAN, Banking‑Zugänge) ausschließlich selbst vorzunehmen.
              Der Anbieter fragt nicht nach PIN/Bankpasswörtern/TAN.
            </p>
            <p>
              Falls Drittgeräte/Drittkonten betroffen sind (z. B. Geräte von Angehörigen), stellt der Kunde sicher, dass die erforderlichen Einwilligungen/Rechte vorliegen.
            </p>
          </div>
        </section>

        <section className="grid gap-2">
          <h2 className="text-lg font-semibold">6. Terminverschiebung, Stornierung, Nichterscheinen</h2>

          <div className="text-zinc-700 grid gap-2">
            <p>
              Terminänderungen oder Stornierungen sind jederzeit möglich und sollen möglichst frühzeitig per Telefon/WhatsApp oder per E‑Mail mitgeteilt werden.
            </p>

            <p>
              <b>Kostenfreie Stornierung / Verschiebung:</b> Bis <b>48 Stunden</b> vor dem vereinbarten Termin ist eine Stornierung oder Terminverschiebung kostenfrei möglich.
            </p>

            <p>
              <b>Stornierung weniger als 48 Stunden vor Termin:</b> Bei einer Stornierung oder Terminverschiebung <b>innerhalb von 48 Stunden</b> vor dem Termin
              berechnen wir eine <b>Ausfallpauschale in Höhe von 50% des Gesamtpreises</b> (inkl. ggf. gebuchter Zuschläge),
              da wir den Termin in der Regel kurzfristig nicht neu vergeben können.
            </p>

            <p>
              <b>Nichterscheinen / kein Zugang:</b> Wenn der Kunde zum Termin nicht anwesend ist oder der Anbieter die Leistung trotz angemessener Wartezeit
              nicht erbringen kann (z. B. kein Zugang zur Wohnung / Kunde nicht erreichbar), wird eine <b>Ausfallpauschale in Höhe von 100% des Gesamtpreises</b> fällig.
            </p>

            <p>
              Dem Kunden bleibt ausdrücklich der Nachweis vorbehalten, dass uns kein Schaden oder ein wesentlich geringerer Schaden entstanden ist.
              Uns bleibt vorbehalten, einen höheren Schaden nachzuweisen.
            </p>

            <p>
              <b>Rückerstattung:</b> Soweit eine Rückerstattung vereinbart oder gesetzlich geschuldet ist, erfolgt diese grundsätzlich über das bei der Zahlung verwendete Zahlungsmittel (Stripe).
            </p>

            <p>
              <b>Absage durch den Anbieter:</b> Muss der Anbieter einen Termin aus Gründen absagen, die er zu vertreten hat, bietet er nach Wahl des Kunden
              einen Ersatztermin an oder erstattet den bereits gezahlten Betrag vollständig zurück.
            </p>
          </div>
        </section>

        <section className="grid gap-2">
          <h2 className="text-lg font-semibold">7. Gewährleistung / Erfolg</h2>
          <p className="text-zinc-700">
            Bei Dienstleistungen schuldet der Anbieter die sorgfältige Durchführung der vereinbarten Leistung, nicht den Eintritt eines bestimmten Erfolgs,
            soweit ein Erfolg von Umständen abhängt, die der Anbieter nicht beherrschen kann (z. B. Drittanbieter‑Störungen, Defekte, fehlende Passwörter,
            gesperrte Konten, Provider‑Ausfälle).
          </p>
        </section>

        <section className="grid gap-2">
          <h2 className="text-lg font-semibold">8. Haftung</h2>
          <div className="text-zinc-700 grid gap-2">
            <p>
              Der Anbieter haftet unbeschränkt bei Vorsatz und grober Fahrlässigkeit sowie bei Verletzung von Leben, Körper oder Gesundheit.
            </p>
            <p>
              Bei einfacher Fahrlässigkeit haftet der Anbieter nur bei Verletzung wesentlicher Vertragspflichten (Kardinalpflichten) und ist dabei der Höhe nach
              auf den typischerweise vorhersehbaren Schaden begrenzt.
            </p>
            <p>
              Eine Haftung für Datenverlust wird – soweit gesetzlich zulässig – ausgeschlossen, sofern der Schaden auf fehlende oder unzureichende Datensicherung
              des Kunden zurückzuführen ist. Der Kunde ist für regelmäßige Backups verantwortlich (soweit möglich/üblich).
            </p>
          </div>
        </section>

        <section className="grid gap-2">
          <h2 className="text-lg font-semibold">9. Datenschutz</h2>
          <p className="text-zinc-700">
            Informationen zur Verarbeitung personenbezogener Daten finden Sie in der Datenschutzerklärung.
          </p>
        </section>

        <section className="grid gap-3">
          <h2 className="text-lg font-semibold">10. Widerrufsbelehrung für Verbraucher</h2>

          <div className="rounded-md border bg-zinc-50 p-3 text-zinc-800">
            <p className="font-semibold">Widerrufsrecht</p>
            <p className="mt-2 text-zinc-700">
              Verbraucher haben das Recht, binnen 14 Tagen ohne Angabe von Gründen diesen Vertrag zu widerrufen.
              Die Widerrufsfrist beträgt 14 Tage ab dem Tag des Vertragsschlusses.
            </p>

            <p className="mt-2 text-zinc-700">
              Um Ihr Widerrufsrecht auszuüben, müssen Sie uns (Digital Hilfe Oktalion, Schilfhof 13, 14478 Potsdam, E‑Mail: info@oktalion.de)
              mittels einer eindeutigen Erklärung (z. B. per E‑Mail oder Brief) über Ihren Entschluss, diesen Vertrag zu widerrufen, informieren.
              Sie können dafür das beigefügte Muster‑Widerrufsformular verwenden, das jedoch nicht vorgeschrieben ist.
            </p>

            <p className="mt-2 text-zinc-700">
              Zur Wahrung der Widerrufsfrist reicht es aus, dass Sie die Mitteilung über die Ausübung des Widerrufsrechts vor Ablauf der Widerrufsfrist absenden.
            </p>

            <p className="mt-3 font-semibold">Folgen des Widerrufs</p>
            <p className="mt-2 text-zinc-700">
              Wenn Sie diesen Vertrag widerrufen, haben wir Ihnen alle Zahlungen, die wir von Ihnen erhalten haben, unverzüglich und spätestens binnen 14 Tagen
              ab dem Tag zurückzuzahlen, an dem die Mitteilung über Ihren Widerruf dieses Vertrags bei uns eingegangen ist.
              Für diese Rückzahlung verwenden wir dasselbe Zahlungsmittel, das Sie bei der ursprünglichen Transaktion eingesetzt haben,
              es sei denn, mit Ihnen wurde ausdrücklich etwas anderes vereinbart.
            </p>

            <p className="mt-2 text-zinc-700">
              Haben Sie verlangt, dass die Dienstleistungen während der Widerrufsfrist beginnen sollen, so haben Sie uns einen angemessenen Betrag zu zahlen,
              der dem Anteil der bis zu dem Zeitpunkt, zu dem Sie uns von der Ausübung des Widerrufsrechts hinsichtlich dieses Vertrags unterrichten,
              bereits erbrachten Dienstleistungen im Vergleich zum Gesamtumfang der im Vertrag vorgesehenen Dienstleistungen entspricht.
            </p>

            <p className="mt-3 font-semibold">Besonderer Hinweis (Erlöschen des Widerrufsrechts)</p>
            <p className="mt-2 text-zinc-700">
              Das Widerrufsrecht kann bei Dienstleistungen erlöschen, wenn die Dienstleistung vollständig erbracht wurde und Sie vor Beginn ausdrücklich zugestimmt haben,
              dass wir vor Ablauf der Widerrufsfrist mit der Leistung beginnen, und Sie Ihre Kenntnis bestätigt haben, dass Ihr Widerrufsrecht mit vollständiger Vertragserfüllung erlischt.
            </p>

            <p className="mt-3 text-sm text-zinc-600">
              Hinweis zur Umsetzung im Buchungsprozess: Wenn ein Termin innerhalb von 14 Tagen liegt, sollte zusätzlich zur AGB‑Checkbox eine separate Checkbox
              für „Ausdrückliche Zustimmung zum Beginn vor Ablauf der Widerrufsfrist + Kenntnis vom Erlöschen“ eingebaut werden.
            </p>
          </div>

          <div className="rounded-md border p-3">
            <p className="font-semibold">Muster‑Widerrufsformular</p>
            <p className="mt-2 text-sm text-zinc-600">
              (Wenn Sie den Vertrag widerrufen wollen, dann füllen Sie bitte dieses Formular aus und senden Sie es zurück.)
            </p>

            <div className="mt-3 whitespace-pre-line text-zinc-700">
{`An:
Digital Hilfe Oktalion
Schilfhof 13
14478 Potsdam
E-Mail: info@oktalion.de

Hiermit widerrufe(n) ich/wir (*) den von mir/uns (*) abgeschlossenen Vertrag über die Erbringung der folgenden Dienstleistung (*)

Bestellt am (*):

Name des/der Verbraucher(s):

Anschrift des/der Verbraucher(s):

Unterschrift des/der Verbraucher(s) (nur bei Mitteilung auf Papier):

Datum:

(*) Unzutreffendes streichen.`}
            </div>
          </div>
        </section>

        <section className="grid gap-2">
          <h2 className="text-lg font-semibold">11. Schlussbestimmungen</h2>
          <div className="text-zinc-700 grid gap-2">
            <p>
              Es gilt deutsches Recht unter Ausschluss des UN‑Kaufrechts. Zwingende Verbraucherschutzvorschriften bleiben unberührt.
            </p>
            <p>
              Sollten einzelne Bestimmungen dieser AGB unwirksam sein, bleibt die Wirksamkeit der übrigen Bestimmungen unberührt.
            </p>
          </div>

        </section>
      </div>
    </div>
  );
}
