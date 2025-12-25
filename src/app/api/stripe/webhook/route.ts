import { NextRequest, NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe";
import { prisma } from "@/lib/prisma";
import { allocateInvoiceNumber } from "@/lib/invoice";
import { generateInvoicePdf } from "@/lib/pdf";
import { sendEmailWithPdf } from "@/lib/email";

export async function POST(req: NextRequest) {
  console.log("[WEBHOOK] HIT", new Date().toISOString());

  const sig = req.headers.get("stripe-signature");
  const secret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!sig || !secret) {
    return NextResponse.json({ error: "Missing webhook secret/signature" }, { status: 400 });
  }

  const rawBody = await req.text();

  let event;
  try {
    const stripe = getStripe(); // <-- lazy init (может кинуть ошибку только при реальном вызове webhook)
    event = stripe.webhooks.constructEvent(rawBody, sig, secret);
    console.log("[WEBHOOK] event.type", (event as any)?.type);
  } catch (err: any) {
    return NextResponse.json({ error: `Webhook error: ${err.message}` }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as any;
    const orderId = session?.metadata?.orderId as string | undefined;
    console.log("[WEBHOOK] orderId", orderId);
    const paymentIntentId = session?.payment_intent as string | undefined;

    if (!orderId) return NextResponse.json({ received: true });

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { package: true, surcharges: true }
    });
    if (!order) return NextResponse.json({ received: true });

    if (order.status === "paid" && order.invoiceNumber && order.pdfPath) {
      return NextResponse.json({ received: true });
    }

    const paidAt = new Date();
    const invoiceNumber = order.invoiceNumber ?? (await allocateInvoiceNumber(paidAt));

    await prisma.order.update({
      where: { id: order.id },
      data: {
        status: "paid",
        invoiceNumber,
        stripePaymentIntentId: paymentIntentId ?? order.stripePaymentIntentId,
        paidAt
      }
    });

    const surchargeItems = order.surcharges.map((s) => ({
      title: s.title,
      amountCents: s.amountCents
    }));

    const { outPath, buffer, filename } = await generateInvoicePdf({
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
        packageTitle: order.package.titleDe,
        subtotalCents: order.subtotalCents,
        surchargeItems,
        totalCents: order.totalCents
      }
    });

    await prisma.order.update({
      where: { id: order.id },
      data: { pdfPath: outPath }
    });

    const notify = process.env.NOTIFY_EMAIL || "info@oktalion.de";

    const subjectClient = `Buchungsbestätigung – ${order.package.titleDe} – ${order.serviceStartsAt.toLocaleString("de-DE")}`;
    const textClient =
`Hallo ${order.customerName},

Ihr Termin ist bestätigt.

Termin: ${order.serviceStartsAt.toLocaleString("de-DE")}
Paket: ${order.package.titleDe}
Adresse: ${order.street} ${order.houseNumber}, ${order.postalCode} ${order.city}

Vorbereitung:
- Gerät + Ladegerät bereitlegen
- WLAN-Name/Passwort (falls WLAN)
- Sensible Eingaben machen Sie immer selbst

Sicherheit:
Ich frage niemals nach PIN/Bankpasswörtern oder TAN.

Ihre Rechnung/Quittung (inkl. 19% MwSt.) ist im Anhang.

Viele Grüße
Andriy Korshunov
oktalion.de
+49 (0) 160 964 436 97
`;

    await sendEmailWithPdf({
      to: order.email,
      subject: subjectClient,
      text: textClient,
      pdfFilename: filename,
      pdfBuffer: buffer as Buffer
    });

    const subjectOwner = `Neue Buchung ${order.orderNumber} – ${order.serviceStartsAt.toLocaleString("de-DE")}`;
    const textOwner =
`Neue Buchung (PAID)

Order: ${order.orderNumber}
Invoice: ${invoiceNumber}
Termin: ${order.serviceStartsAt.toLocaleString("de-DE")}
Paket: ${order.package.titleDe}
Zone: ${order.zone}

Kunde:
${order.customerName}
${order.phone}
${order.email}

Adresse:
${order.street} ${order.houseNumber}
${order.postalCode} ${order.city}
Etage/Aufzug: ${order.floorElevator || "-"}
Klingelcode: ${order.doorCode || "-"}

Problem:
${order.problemText}

Gerät:
${order.deviceType} ${order.deviceModel || ""}

Summe: ${(order.totalCents / 100).toFixed(2)} EUR (inkl. 19% MwSt.)
Stripe PI: ${paymentIntentId || "-"}

Admin-Link: /de/admin/orders/${order.id}
`;

    await sendEmailWithPdf({
      to: notify,
      subject: subjectOwner,
      text: textOwner,
      pdfFilename: filename,
      pdfBuffer: buffer as Buffer
    });
  }

  return NextResponse.json({ received: true });
}
