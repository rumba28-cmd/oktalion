import { prisma } from "@/lib/prisma";
import { addMinutes, addDays, set } from "date-fns";
import { allocateInvoiceNumber } from "@/lib/invoice";
import { generateInvoicePdf } from "@/lib/pdf";

function generateOrderNumber() {
  const year = new Date().getFullYear();
  const rand = Math.floor(Math.random() * 90000) + 10000;
  return `AK-${year}-${rand}`;
}

function isWeekend(date: Date) {
  const d = date.getDay(); // 0 Sun, 6 Sat
  return d === 0 || d === 6;
}

async function main() {
  // 1) Берём любой активный пакет
  const pkg = await prisma.servicePackage.findFirst({
    where: { active: true },
    orderBy: [{ sortOrder: "asc" }, { code: "asc" }]
  });
  if (!pkg) throw new Error("No active ServicePackage found");

  const zone = "BERLIN" as const;

  // 2) Берём workingRule, чтобы взять bufferMin
  const now = new Date();
  const day = addDays(now, 1);
  const startsAt = set(day, { hours: 10, minutes: 0, seconds: 0, milliseconds: 0 });

  const dayType = isWeekend(startsAt) ? (startsAt.getDay() === 6 ? "SATURDAY" : "SUNDAY") : "WEEKDAY";
  const wr = await prisma.workingRule.findFirst({ where: { zone, dayType, active: true } });
  if (!wr) throw new Error(`No WorkingRule for ${zone} ${dayType}`);

  const endsAt = addMinutes(startsAt, pkg.durationMin);
  const bufferEndsAt = addMinutes(endsAt, wr.bufferMin);

  // 3) Цена (без доплат)
  const subtotalCents = pkg.basePriceCents;
  const surchargeCents = 0;
  const totalCents = subtotalCents + surchargeCents;

  // 4) Создаём заказ (сразу paid, чтобы тестить Rechnung/PDF)
  const orderNumber = generateOrderNumber();
  const paidAt = new Date();

  const order = await prisma.order.create({
    data: {
      orderNumber,
      status: "paid",
      zone,
      packageId: pkg.id,

      serviceStartsAt: startsAt,
      serviceEndsAt: endsAt,
      bufferEndsAt,

      customerName: "Test Kunde",
      email: "test@example.com",
      phone: "+49 151 00000000",

      street: "Musterstraße",
      houseNumber: "12A",
      postalCode: "10115",
      city: "Berlin",

      problemText: "Test problem for PDF + admin orders",
      deviceType: "iPhone",
      deviceModel: "Test",

      privacyAcceptedAt: new Date(),
      securityAcceptedAt: new Date(),
      widerrufAcceptedAt: null,

      currency: "EUR",
      subtotalCents,
      surchargeCents,
      totalCents,

      paidAt
    }
  });

  // 5) Назначаем invoiceNumber и генерим PDF (как в webhook)
  const invoiceNumber = await allocateInvoiceNumber(paidAt);

  const { outPath } = await generateInvoicePdf({
    invoiceNumber,
    orderNumber: order.orderNumber,
    invoiceDate: paidAt,
    paidAt,

    customer: {
      name: order.customerName,
      street: order.street,
      houseNumber: order.houseNumber,
      postalCode: order.postalCode,
      city: order.city
    },

    service: {
      dateTime: order.serviceStartsAt,
      packageTitle: pkg.titleDe,
      subtotalCents: order.subtotalCents,
      surchargeItems: [],
      totalCents: order.totalCents
    }
  });

  await prisma.order.update({
    where: { id: order.id },
    data: {
      invoiceNumber,
      pdfPath: outPath
    }
  });

  console.log("✅ Test order created");
  console.log("Order ID:", order.id);
  console.log("Order number:", order.orderNumber);
  console.log("Invoice:", invoiceNumber);
  console.log("PDF path:", outPath);
  console.log("Open admin:");
  console.log(`http://localhost:3000/de/admin/orders/${order.id}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
