import fs from "node:fs";
import path from "node:path";
import React from "react";
import { pdf, Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";
import { centsToEur, splitGrossIntoNetVat } from "@/lib/money";

type PdfInput = {
  invoiceNumber: string;
  orderNumber: string;
  invoiceDate: Date;
  paidAt: Date;

  customer: {
    name: string;
    street: string;
    houseNumber: string;
    postalCode: string;
    city: string;
  };

  service: {
    dateTime: Date;
    packageTitle: string;
    subtotalCents: number;
    surchargeItems: Array<{ title: string; amountCents: number }>;
    totalCents: number;
  };
};

// Верхняя “шапка” — только адрес
const SELLER_TOP = {
  name: "Andriy Korshunov",
  street: "Schilfhof 13",
  postalCity: "14478 Potsdam"
};

// Контакты/банк/налоги — внизу страницы
const SELLER_BOTTOM = {
  email: "info@oktalion.de",
  phone: "+49 (0) 160 964 436 97",
  vatId: "DE355636551",
  taxNo: "046/240/03859",
  iban: "DE57160500001000638240",
  bic: "WELADED1MPB"
};

const styles = StyleSheet.create({
  page: { padding: 32, fontSize: 11, fontFamily: "Helvetica" },

  row: { flexDirection: "row", justifyContent: "space-between", gap: 16 },

  h1: { fontSize: 18, marginBottom: 12 },
  h2: { fontSize: 12, marginTop: 14, marginBottom: 6 },

  box: { border: "1px solid #ddd", padding: 10, borderRadius: 4 },
  muted: { color: "#555" },

  tableRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderBottom: "1px solid #eee",
    paddingVertical: 6
  },

  footer: {
    marginTop: 16,
    fontSize: 9,
    color: "#555"
  }
});

function RechnungDoc(input: PdfInput) {
  const vatRate = Number(process.env.VAT_RATE ?? "0.19");
  const split = splitGrossIntoNetVat(input.service.totalCents, vatRate);

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Text style={styles.h1}>Rechnung / Quittung</Text>

        {/* TOP ROW */}
        <View style={styles.row}>
          <View style={{ width: "55%" }}>
            <Text style={{ fontSize: 12, marginBottom: 4 }}>{SELLER_TOP.name}</Text>
            <Text style={styles.muted}>{SELLER_TOP.street}</Text>
            <Text style={styles.muted}>{SELLER_TOP.postalCity}</Text>
          </View>

          <View style={{ width: "40%" }}>
            <View style={styles.box}>
              <Text>Rechnungsnr.: {input.invoiceNumber}</Text>
              <Text>Bestellnr.: {input.orderNumber}</Text>
              <Text>Rechnungsdatum: {input.invoiceDate.toLocaleDateString("de-DE")}</Text>
              <Text>Zahlungsdatum: {input.paidAt.toLocaleDateString("de-DE")}</Text>
            </View>
          </View>
        </View>

        {/* CUSTOMER */}
        <Text style={styles.h2}>Rechnungsempfänger</Text>
        <View style={styles.box}>
          <Text>{input.customer.name}</Text>
          <Text>
            {input.customer.street} {input.customer.houseNumber}
          </Text>
          <Text>
            {input.customer.postalCode} {input.customer.city}
          </Text>
        </View>

        {/* SERVICE */}
        <Text style={styles.h2}>Termin / Leistung</Text>
        <View style={styles.box}>
          <Text>Termin: {input.service.dateTime.toLocaleString("de-DE")}</Text>
          <Text>Paket: {input.service.packageTitle}</Text>
        </View>

        {/* ITEMS */}
        <Text style={styles.h2}>Positionen</Text>
        <View style={styles.box}>
          <View style={styles.tableRow}>
            <Text>Paket</Text>
            <Text>{centsToEur(input.service.subtotalCents)} €</Text>
          </View>

          {input.service.surchargeItems.map((s, idx) => (
            <View key={idx} style={styles.tableRow}>
              <Text>{s.title}</Text>
              <Text>{centsToEur(s.amountCents)} €</Text>
            </View>
          ))}

          <View style={[styles.tableRow, { borderBottom: "none" }]}>
            <Text style={{ fontSize: 12 }}>Gesamt (brutto)</Text>
            <Text style={{ fontSize: 12 }}>{centsToEur(input.service.totalCents)} €</Text>
          </View>
        </View>

        {/* VAT SPLIT */}
        <Text style={styles.h2}>MwSt.-Ausweis (inkl. 19% MwSt.)</Text>
        <View style={styles.box}>
          <View style={styles.row}>
            <Text>Netto</Text>
            <Text>{centsToEur(split.netCents)} €</Text>
          </View>
          <View style={styles.row}>
            <Text>MwSt. (19%)</Text>
            <Text>{centsToEur(split.vatCents)} €</Text>
          </View>
          <View style={styles.row}>
            <Text>Brutto</Text>
            <Text>{centsToEur(split.grossCents)} €</Text>
          </View>
        </View>

        {/* BOTTOM INFO */}
        <Text style={styles.h2}>Kontakt / Bankverbindung</Text>
        <View style={styles.box}>
          <Text>E-Mail: {SELLER_BOTTOM.email}</Text>
          <Text>Telefon: {SELLER_BOTTOM.phone}</Text>
          <Text>USt-IdNr.: {SELLER_BOTTOM.vatId}</Text>
          <Text>St.-Nr.: {SELLER_BOTTOM.taxNo}</Text>
          <Text>IBAN: {SELLER_BOTTOM.iban}</Text>
          <Text>BIC: {SELLER_BOTTOM.bic}</Text>
        </View>

        <Text style={styles.footer}>
          Hinweis: Technische Hilfe & Schulung. Keine Pflege/Medizin, keine Finanz- oder Rechtsberatung.
        </Text>
      </Page>
    </Document>
  );
}

export async function generateInvoicePdf(params: PdfInput) {
  const outDir = process.env.PDF_STORAGE_DIR ?? "./storage/invoices";
  fs.mkdirSync(outDir, { recursive: true });

  const filename = `${params.invoiceNumber}.pdf`;
  const outPath = path.join(outDir, filename);

  // ВАЖНО: типы @react-pdf/renderer ожидают ReactElement<Document>,
  // а мы передаём ReactElement нашего компонента, который возвращает <Document>.
  // В рантайме это корректно, поэтому кастуем для TS.
  const docElement = React.createElement(RechnungDoc, params as any) as unknown as any;
  const instance = pdf(docElement);

  const maybe = await instance.toBuffer();

  // toBuffer() может вернуть Buffer/Uint8Array или PDFDocument (stream) — нормализуем в Buffer
  const buf: Buffer = await (async () => {
    if (Buffer.isBuffer(maybe)) return maybe;
    if (maybe instanceof Uint8Array) return Buffer.from(maybe);

    // PDFDocument (pdfkit) — readable stream
    if (maybe && typeof (maybe as any).on === "function") {
      return await new Promise<Buffer>((resolve, reject) => {
        const chunks: Buffer[] = [];
        (maybe as any).on("data", (chunk: any) => {
          chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
        });
        (maybe as any).on("end", () => resolve(Buffer.concat(chunks)));
        (maybe as any).on("error", reject);
      });
    }

    throw new Error(`Unexpected pdf buffer type: ${typeof maybe}`);
  })();

  fs.writeFileSync(outPath, buf);
  return { outPath, buffer: buf, filename };
}
