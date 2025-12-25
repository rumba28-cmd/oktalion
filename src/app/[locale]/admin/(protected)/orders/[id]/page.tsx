import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { assertAdmin } from "@/lib/adminAuth";
import { revalidatePath } from "next/cache";
import { allocateInvoiceNumber } from "@/lib/invoice";
import { generateInvoicePdf } from "@/lib/pdf";
import { sendEmailWithPdf } from "@/lib/email";

function eur(cents: number) {
  return (cents / 100).toFixed(2);
}

function fmt(dt: Date | null) {
  if (!dt) return "—";
  return dt.toLocaleString("de-DE", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  });
}

export default async function Page({
  params
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;

  const order = await prisma.order.findUnique({
    where: { id },
    include: { package: true, surcharges: true }
  });
  if (!order) notFound();

  async function generateRechnungPdf() {
    "use server";
    await assertAdmin();

    const fresh = await prisma.order.findUnique({
      where: { id },
      include: { package: true, surcharges: true }
    });
    if (!fresh) throw new Error("Order not found");

    // Номер счета выдаём один раз. Если уже есть — не меняем.
    const invoiceDate = fresh.paidAt ?? fresh.createdAt ?? new Date();
    const paidAt = fresh.paidAt ?? invoiceDate;

    const invoiceNumber = fresh.invoiceNumber ?? (await allocateInvoiceNumber(invoiceDate));

    const surchargeItems = fresh.surcharges.map((s) => ({
      title: s.title,
      amountCents: s.amountCents
    }));

    const { outPath } = await generateInvoicePdf({
      invoiceNumber,
      orderNumber: fresh.orderNumber,
      invoiceDate,
      paidAt,
      customer: {
        name: fresh.customerName,
        street: fresh.street,
        houseNumber: fresh.houseNumber,
        postalCode: fresh.postalCode,
        city: fresh.city
      },
      service: {
        dateTime: fresh.serviceStartsAt,
        packageTitle: fresh.package.titleDe,
        subtotalCents: fresh.subtotalCents,
        surchargeItems,
        totalCents: fresh.totalCents
      }
    });

    await prisma.order.update({
      where: { id: fresh.id },
      data: { invoiceNumber, pdfPath: outPath }
    });

    revalidatePath(`/${locale}/admin/orders/${id}`);
    revalidatePath(`/${locale}/admin/orders`);
  }

  async function resendEmails() {
    "use server";
    await assertAdmin();

    const fresh = await prisma.order.findUnique({
      where: { id },
      include: { package: true, surcharges: true }
    });
    if (!fresh) throw new Error("Order not found");
    if (fresh.status !== "paid") throw new Error("Resend only for PAID orders");

    const invoiceDate = fresh.paidAt ?? fresh.createdAt ?? new Date();
    const paidAt = fresh.paidAt ?? invoiceDate;
    const invoiceNumber = fresh.invoiceNumber ?? (await allocateInvoiceNumber(invoiceDate));

    const surchargeItems = fresh.surcharges.map((s) => ({
      title: s.title,
      amountCents: s.amountCents
    }));

    const { outPath, buffer, filename } = await generateInvoicePdf({
      invoiceNumber,
      orderNumber: fresh.orderNumber,
      invoiceDate,
      paidAt,
      customer: {
        name: fresh.customerName,
        street: fresh.street,
        houseNumber: fresh.houseNumber,
        postalCode: fresh.postalCode,
        city: fresh.city
      },
      service: {
        dateTime: fresh.serviceStartsAt,
        packageTitle: fresh.package.titleDe,
        subtotalCents: fresh.subtotalCents,
        surchargeItems,
        totalCents: fresh.totalCents
      }
    });

    await prisma.order.update({
      where: { id: fresh.id },
      data: { invoiceNumber, pdfPath: outPath }
    });

    const notify = process.env.NOTIFY_EMAIL || "info@oktalion.de";

    const subjectClient = `Buchungsbestätigung – ${fresh.package.titleDe} – ${fresh.serviceStartsAt.toLocaleString("de-DE")}`;
    const textClient =
`Hallo ${fresh.customerName},

Ihr Termin ist bestätigt.

Termin: ${fresh.serviceStartsAt.toLocaleString("de-DE")}
Paket: ${fresh.package.titleDe}
Adresse: ${fresh.street} ${fresh.houseNumber}, ${fresh.postalCode} ${fresh.city}

Ihre Rechnung/Quittung (inkl. 19% MwSt.) ist im Anhang.
`;

    await sendEmailWithPdf({
      to: fresh.email,
      subject: subjectClient,
      text: textClient,
      pdfFilename: filename,
      pdfBuffer: buffer as Buffer
    });

    const subjectOwner = `Re-SEND ${fresh.orderNumber} – ${fresh.serviceStartsAt.toLocaleString("de-DE")}`;
    const textOwner =
`Re-SEND (PAID)

Order: ${fresh.orderNumber}
Invoice: ${invoiceNumber}
Termin: ${fresh.serviceStartsAt.toLocaleString("de-DE")}
Paket: ${fresh.package.titleDe}
Zone: ${fresh.zone}

Kunde:
${fresh.customerName}
${fresh.phone}
${fresh.email}

Summe: ${eur(fresh.totalCents)} EUR (inkl. 19% MwSt.)
`;

    await sendEmailWithPdf({
      to: notify,
      subject: subjectOwner,
      text: textOwner,
      pdfFilename: filename,
      pdfBuffer: buffer as Buffer
    });

    revalidatePath(`/${locale}/admin/orders/${id}`);
  }

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Order {order.orderNumber}</h1>
          <div className="text-sm text-zinc-700">
            Status: <b>{order.status}</b> · Created: {fmt(order.createdAt)} · Paid: {fmt(order.paidAt)}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <a className="rounded-md border px-3 py-2 text-sm" href={`/${locale}/admin/orders`}>
            ← Back
          </a>

          <a className="rounded-md border px-3 py-2 text-sm" href={`/api/admin/orders/${order.id}/pdf`}>
            Download PDF
          </a>

          <form action={generateRechnungPdf}>
            <button className="rounded-md bg-zinc-900 px-3 py-2 text-sm text-white">
              Rechnung PDF erzeugen / neu erzeugen
            </button>
          </form>

          <form action={resendEmails}>
            <button className="rounded-md border px-3 py-2 text-sm">
              Resend emails
            </button>
          </form>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-lg border p-4">
          <div className="font-semibold">Customer</div>
          <div className="mt-2 text-sm">
            <div><b>{order.customerName}</b></div>
            <div>{order.email}</div>
            <div>{order.phone}</div>
          </div>

          <div className="mt-4 font-semibold">Address</div>
          <div className="mt-2 text-sm">
            {order.street} {order.houseNumber}<br />
            {order.postalCode} {order.city}<br />
            Etage/Aufzug: {order.floorElevator ?? "—"}<br />
            Klingelcode: {order.doorCode ?? "—"}
          </div>
        </div>

        <div className="rounded-lg border p-4">
          <div className="font-semibold">Service</div>
          <div className="mt-2 text-sm">
            <div>Termin: <b>{fmt(order.serviceStartsAt)}</b></div>
            <div>Paket: <b>{order.package.titleDe}</b></div>
            <div>Zone: <b>{order.zone}</b></div>
          </div>

          <div className="mt-4 font-semibold">Problem / Device</div>
          <div className="mt-2 text-sm whitespace-pre-wrap">{order.problemText}</div>
          <div className="mt-2 text-sm text-zinc-700">
            {order.deviceType} {order.deviceModel ?? ""}
          </div>
        </div>
      </div>

      <div className="rounded-lg border p-4">
        <div className="font-semibold">Invoice / PDF</div>
        <div className="mt-2 text-sm">
          <div>Invoice: <b>{order.invoiceNumber ?? "—"}</b></div>
          <div>Subtotal: {eur(order.subtotalCents)} €</div>
          <div>Surcharges: {eur(order.surchargeCents)} €</div>
          <div>Total: <b>{eur(order.totalCents)} €</b></div>

          <div className="mt-3 text-xs text-zinc-600">
            PDF path: {order.pdfPath ?? "—"}
          </div>
        </div>

        <div className="mt-4">
          <div className="font-semibold">Surcharges items</div>
          <ul className="mt-2 list-disc pl-5 text-sm text-zinc-700">
            {order.surcharges.length ? (
              order.surcharges.map((s) => (
                <li key={s.id}>
                  {s.title}: {eur(s.amountCents)} €
                </li>
              ))
            ) : (
              <li>—</li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}
