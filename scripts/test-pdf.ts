import { generateInvoicePdf } from "@/lib/pdf";

async function main() {
  const now = new Date();

  const res = await generateInvoicePdf({
    invoiceNumber: "R-2025-000002",
    orderNumber: "AK-2025-12345",
    invoiceDate: now,
    paidAt: now,

    customer: {
      name: "Test Kunde",
      street: "Musterstraße",
      houseNumber: "12A",
      postalCode: "10115",
      city: "Berlin"
    },

    service: {
      dateTime: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000),
      packageTitle: "WhatsApp & Anrufe (90 Min.)",
      subtotalCents: 11900,
      surchargeItems: [
        { title: "Potsdam Zuschlag", amountCents: 1500 },
        { title: "Wochenende Zuschlag", amountCents: 2000 }
      ],
      totalCents: 11900 + 1500 + 2000
    }
  });

  console.log("PDF written:");
  console.log("outPath:", res.outPath);
  console.log("filename:", res.filename);
  console.log("buffer bytes:", (res.buffer as Buffer).length);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
