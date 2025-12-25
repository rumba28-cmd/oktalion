import type { Metadata } from "next";
import { alternatesFor, type Locale } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const l = (["de", "ru", "uk"].includes(locale) ? locale : "de") as Locale;

  return {
    title: "Datenschutzerklärung",
    description: "Informationen zur Verarbeitung personenbezogener Daten (DSGVO).",
    alternates: alternatesFor("datenschutz", l)
  };
}

export default function Page() {
  return (
    <div className="grid gap-6">
      <h1 className="text-3xl font-semibold">Datenschutzerklärung</h1>

      <div className="grid gap-6 rounded-lg border p-4 text-zinc-800">
        <section className="grid gap-2">
          <h2 className="text-lg font-semibold">1. Verantwortlicher</h2>
          <p className="text-zinc-700">
            Digital Hilfe Oktalion, Schilfhof 13, 14478 Potsdam, Deutschland <br />
            E-Mail: info@oktalion.de, Telefon: +49 (0) 160 964 436 97
          </p>
          <p className="text-sm text-zinc-600">
            Hinweis: Wir bieten technische Hilfe und Schulung vor Ort an (Berlin/Potsdam). Keine Pflege/Medizin, keine Rechts- oder Finanzberatung.
          </p>
        </section>

        <section className="grid gap-2">
          <h2 className="text-lg font-semibold">2. Überblick: Welche Daten verarbeiten wir?</h2>
          <div className="text-zinc-700 grid gap-2">
            <p><b>a) Beim Besuch der Website:</b> technische Zugriffsdaten (z. B. IP-Adresse, Datum/Uhrzeit, angeforderte Seite, User-Agent), soweit dies für Betrieb und Sicherheit erforderlich ist.</p>
            <p><b>b) Kontaktformular:</b> Name, E-Mail, optional Telefon, Nachrichtentext.</p>
            <p><b>c) Terminbuchung:</b> Name, E-Mail, Telefon, Einsatzadresse (Straße/Hausnummer/PLZ/Ort), optionale Zusatzinfos (Etage/Aufzug, Türhinweise), Terminzeit, Paket, Zone (Berlin/Potsdam), Kurzbeschreibung des Anliegens, Gerätetyp/Modell.</p>
            <p><b>d) Zahlung:</b> Zahlungsabwicklung über Stripe. Wir erhalten von Stripe Zahlungsstatus und Transaktionsreferenzen; Zahlungsdaten (z. B. Kartendaten) werden direkt bei Stripe verarbeitet.</p>
            <p><b>e) Rechnungs-/Belegdaten:</b> Rechnungsnummer, Leistungszeit, Betrag, MwSt., Rechnungs-/Adressdaten (für Beleg/Rechnung).</p>
            <p><b>f) Einwilligungs-/Einstellungsdaten:</b> Cookie-/Analytics-Einwilligung (lokal im Browser gespeichert).</p>
            <p>
              <b>g) Spam-Schutz (Google reCAPTCHA v3):</b> Wir nutzen reCAPTCHA, um automatisierte Anfragen/Buchungen zu verhindern.
              Dabei können u. a. IP-Adresse, Browser-/Geräteinformationen, Referrer, Maus-/Touch-Interaktionen, Zeitstempel sowie ein
              reCAPTCHA-Token verarbeitet werden.
            </p>
          </div>
        </section>

        <section className="grid gap-2">
          <h2 className="text-lg font-semibold">3. Zwecke und Rechtsgrundlagen</h2>
          <div className="text-zinc-700 grid gap-2">
            <p><b>Terminbuchung und Durchführung der Dienstleistung</b> (inkl. Planung, Anfahrt, Kommunikation, ggf. Rückfragen): Art. 6 Abs. 1 lit. b DSGVO (Vertrag / vorvertragliche Maßnahmen).</p>
            <p><b>Rechnung/Quittung, steuer- und handelsrechtliche Pflichten</b>: Art. 6 Abs. 1 lit. c DSGVO (rechtliche Verpflichtung).</p>
            <p><b>Missbrauchs-/Betrugsprävention, IT-Sicherheit, Fehleranalyse</b>: Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an sicherem Betrieb und Schutz vor Missbrauch).</p>
            <p>
              <b>Spam-/Missbrauchsschutz (Google reCAPTCHA v3)</b>: Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an Schutz der Website
              und Formulare). Anbieter: Google Ireland Limited. Eine Übermittlung an Google LLC (USA) kann nicht ausgeschlossen werden.
              Weitere Informationen:{" "}
              <a className="underline" href="https://policies.google.com/privacy" target="_blank" rel="noreferrer">
                https://policies.google.com/privacy
              </a>
              .
            </p>
            <p><b>Webanalyse (Google Analytics)</b>: Art. 6 Abs. 1 lit. a DSGVO (Einwilligung) i.V.m. § 25 Abs. 1 TDDDG (Zugriff auf Informationen im Endgerät / Tracking-Technologien).</p>
          </div>
        </section>

        <section className="grid gap-2">
          <h2 className="text-lg font-semibold">4. Empfänger / Dienstleister</h2>
          <div className="text-zinc-700 grid gap-2">
            <p><b>a) Hosting / technische Infrastruktur</b><br/>
              Unsere Website wird bei einem Hosting-/Infrastruktur-Anbieter betrieben. Dabei können technische Zugriffsdaten verarbeitet werden.
              <br/>[BHetzner Online GmbH, Industriestr. 25, 91710 Gunzenhausen]
            </p>

            <p><b>b) Zahlungsabwicklung (Stripe)</b><br/>
              Für Online-Zahlungen nutzen wir Stripe (z. B. Stripe Checkout). Dabei werden die zur Zahlung erforderlichen Daten an Stripe übermittelt.
              Stripe verarbeitet Zahlungsdaten eigenverantwortlich bzw. als Dienstleister nach den jeweiligen Vertrags-/Datenschutzbedingungen.
              Es kann zu Übermittlungen in Drittländer (z. B. USA) kommen; Stripe stellt hierfür Übermittlungsmechanismen (z. B. SCC) bereit. 
              Mehr dazu in den Stripe-Informationen/Verträgen (u. a. Data Transfers Addendum, Stand 17.06.2025).
            </p>

            <p><b>c) E-Mail-Versand (Resend)</b><br/>
              Für den Versand von Bestätigungs-E-Mails und ggf. Anhängen (PDF-Rechnung/Quittung) nutzen wir Resend (Plus Five Five, Inc.). 
              Dabei werden E-Mail-Adresse sowie E-Mail-Inhalte (und ggf. PDF-Anhang) verarbeitet.
            </p>

            <p><b>d) Google Analytics (optional, nur nach Einwilligung)</b><br/>
              Wenn Sie zustimmen, nutzen wir Google Analytics (Google Ireland Limited). Dabei können Nutzungsdaten verarbeitet werden; eine Übermittlung in Drittländer (z. B. USA) ist möglich.
            </p>
          </div>

          <div className="text-sm text-zinc-600">
            Hinweis: Mit Dienstleistern schließen wir – soweit erforderlich – Verträge zur Auftragsverarbeitung (Art. 28 DSGVO) bzw. nutzen geeignete Garantien bei Drittlandübermittlungen (Art. 44 ff. DSGVO).
          </div>
        </section>

        <section className="grid gap-2">
          <h2 className="text-lg font-semibold">5. Kontaktformular</h2>
          <div className="text-zinc-700 grid gap-2">
            <p>
              Wenn Sie uns über das Kontaktformular schreiben, verarbeiten wir Ihre Angaben zur Bearbeitung Ihrer Anfrage und für Anschlussfragen.
            </p>
            <p>
              Pflichtangaben sind Name, E-Mail und Nachricht. Telefon ist freiwillig. Bitte senden Sie uns über das Formular keine besonders sensiblen Informationen
              (z. B. Gesundheitsdaten, Bankzugänge, PIN/TAN).
            </p>
          </div>
        </section>

        <section className="grid gap-2">
          <h2 className="text-lg font-semibold">6. Terminbuchung, Kommunikation, Rechnung</h2>
          <div className="text-zinc-700 grid gap-2">
            <p>
              Für die Terminbuchung benötigen wir Kontakt- und Adressdaten, damit wir den Hausbesuch durchführen und den Termin organisieren können.
              Nach Zahlung erhalten Sie eine Bestätigung per E-Mail sowie eine Rechnung/Quittung als PDF.
            </p>
            <p>
              Rechnungs- und Buchungsdaten speichern wir im Rahmen gesetzlicher Aufbewahrungspflichten (regelmäßig bis zu 10 Jahre).
              Eine Löschung von Daten kann daher eingeschränkt sein, wenn gesetzliche Pflichten entgegenstehen.
            </p>
          </div>
        </section>

        <section className="grid gap-2">
          <h2 className="text-lg font-semibold">7. Cookies / Local Storage / Einwilligungsverwaltung</h2>
          <div className="text-zinc-700 grid gap-2">
            <p>
              Wir setzen eine Einwilligungsabfrage für Webanalyse ein. Ihre Auswahl wird lokal im Browser gespeichert, damit die Entscheidung beim nächsten Besuch berücksichtigt wird.
            </p>
            <p>
              Google Analytics wird erst geladen, wenn Sie aktiv zustimmen. Ohne Zustimmung findet keine Webanalyse durch Google Analytics statt.
            </p>
            <p className="text-sm text-zinc-600">
              Tipp für saubere UX/Compliance: Ergänze zusätzlich einen Link/Button „Cookie-Einstellungen“, der die Einwilligung zurücksetzen kann.
            </p>
          </div>
        </section>

        <section className="grid gap-2">
          <h2 className="text-lg font-semibold">8. Speicherdauer</h2>
          <div className="text-zinc-700 grid gap-2">
            <p><b>a) Buchungs-/Rechnungsdaten:</b> nach gesetzlichen Vorgaben (typisch bis zu 10 Jahre).</p>
            <p><b>b) Kontaktanfragen:</b> so lange, wie es für Bearbeitung und Anschlussfragen erforderlich ist; danach löschen wir sie bzw. archivieren nur, soweit notwendig.</p>
            <p><b>c) Server-/Sicherheitslogs:</b> in der Regel kurzzeitig; Details hängen vom Hosting ab.</p>
          </div>
        </section>

        <section className="grid gap-2">
          <h2 className="text-lg font-semibold">9. Ihre Rechte</h2>
          <div className="text-zinc-700 grid gap-2">
            <p>
              Sie haben – soweit die Voraussetzungen vorliegen – Rechte auf Auskunft (Art. 15 DSGVO), Berichtigung (Art. 16 DSGVO),
              Löschung (Art. 17 DSGVO), Einschränkung (Art. 18 DSGVO), Datenübertragbarkeit (Art. 20 DSGVO) und Widerspruch (Art. 21 DSGVO).
            </p>
            <p>
              Einwilligungen können Sie jederzeit mit Wirkung für die Zukunft widerrufen (Art. 7 Abs. 3 DSGVO).
            </p>
          </div>
        </section>

        <section className="grid gap-2">
          <h2 className="text-lg font-semibold">10. Beschwerderecht bei der Aufsichtsbehörde</h2>
          <div className="text-zinc-700 grid gap-2">
            <p>
              Sie haben das Recht, sich bei einer Datenschutzaufsichtsbehörde zu beschweren. Zuständig für Brandenburg ist z. B.:
              <br />
              Die Landesbeauftragte für den Datenschutz und für das Recht auf Akteneinsicht Brandenburg (LDA Brandenburg) <br />
              Stahnsdorfer Damm 77, 14532 Kleinmachnow <br />
              E-Mail: Poststelle@LDA.Brandenburg.de, Telefon: 033203/356-0
            </p>
          </div>
        </section>

        <section className="grid gap-2">
          <h2 className="text-lg font-semibold">11. Stand / Änderungen</h2>
          <p className="text-zinc-700">
            Stand: {new Date().toLocaleDateString("de-DE")}. Wir passen diese Datenschutzerklärung an, wenn sich Prozesse, Tools oder Rechtslage ändern.
          </p>
        </section>
      </div>
    </div>
  );
}