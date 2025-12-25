import { NextRequest, NextResponse } from "next/server";
import { addMinutes, differenceInCalendarDays, parseISO, set } from "date-fns";
import { prisma } from "@/lib/prisma";
import { CreateCheckoutSchema } from "@/lib/zod";
import { getStripe } from "@/lib/stripe";
import { Zone } from "@prisma/client";
import { getOrCreateCustomer } from "@/lib/customer";
import { computePricing } from "@/lib/pricing";

function generateOrderNumber() {
  const year = new Date().getFullYear();
  const rand = Math.floor(Math.random() * 90000) + 10000;
  return `AK-${year}-${rand}`;
}

function isWeekend(date: Date) {
  const d = date.getDay();
  return d === 0 || d === 6;
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = CreateCheckoutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Bad request", details: parsed.error.flatten() }, { status: 400 });
  }

  const input = parsed.data;
  const zone = input.zone as Zone;
  const locale = input.locale;

  const pkg = await prisma.servicePackage.findUnique({ where: { id: input.packageId } });
  if (!pkg || !pkg.active) return NextResponse.json({ error: "Package not found" }, { status: 404 });

  const day = parseISO(input.date);
  const [hh, mm] = input.time.split(":").map(Number);
  const startsAt = set(day, { hours: hh, minutes: mm, seconds: 0, milliseconds: 0 });

  const days = differenceInCalendarDays(startsAt, new Date());
  const widerrufNeeded = days < 14;

  const dayType = isWeekend(startsAt) ? (startsAt.getDay() === 6 ? "SATURDAY" : "SUNDAY") : "WEEKDAY";
  const wr = await prisma.workingRule.findFirst({ where: { zone, active: true, dayType } });
  if (!wr) return NextResponse.json({ error: "No working rule" }, { status: 400 });

  const endsAt = addMinutes(startsAt, pkg.durationMin);
  const bufferEndsAt = addMinutes(endsAt, wr.bufferMin);

  const pricing = await computePricing({
    zone,
    startsAt,
    subtotalCents: pkg.basePriceCents,
    extra30: input.extra30
  });

  
  // Auto-expire old pending payments (TTL)
  const ttlMin = Number(process.env.PENDING_PAYMENT_TTL_MIN ?? "30");
  const cutoff = new Date(Date.now() - ttlMin * 60 * 1000);

  await prisma.order.updateMany({
    where: { status: "pending_payment", createdAt: { lt: cutoff } },
    data: { status: "expired" }
  });

const overlap = await prisma.order.findFirst({
    where: {
      status: { in: ["pending_payment", "paid"] },
      serviceStartsAt: { lt: bufferEndsAt },
      bufferEndsAt: { gt: startsAt }
    }
  });
  if (overlap) {
    return NextResponse.json({ error: "Slot not available" }, { status: 409 });
  }

  const customer = await getOrCreateCustomer({
    email: input.email,
    phone: input.phone,
    name: input.customerName
  });

  const orderNumber = generateOrderNumber();

  let order;
  try {
    order = await prisma.order.create({
      data: {
        orderNumber,
        status: "pending_payment",
        zone,
        packageId: pkg.id,

        customerId: customer.id,
        customerNumber: customer.customerNumber,

        serviceStartsAt: startsAt,
        serviceEndsAt: endsAt,
        bufferEndsAt,

        customerName: input.customerName,
        phone: input.phone,
        email: input.email,

        street: input.street,
        houseNumber: input.houseNumber,
        postalCode: input.postalCode,
        city: input.city,

        floorElevator: input.floorElevator || null,
        doorCode: input.doorCode || null,

        problemText: input.problemText,
        deviceType: input.deviceType,
        deviceModel: input.deviceModel || null,

        privacyAcceptedAt: new Date(),
        securityAcceptedAt: new Date(),
        widerrufAcceptedAt: widerrufNeeded ? null : null,

        currency: "EUR",
        subtotalCents: pricing.subtotalCents,
        surchargeCents: pricing.surchargeCents,
        totalCents: pricing.totalCents,

        surcharges: {
          create: pricing.surchargeRows.map((s) => ({
            code: s.code,
            title: s.title,
            kind: s.kind,
            value: s.value,
            amountCents: s.amountCents
          }))
        }
      }
    });
  } catch {
    return NextResponse.json({ error: "Slot not available" }, { status: 409 });
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  const stripe = getStripe(); // <-- lazy init (не ломает build)
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    success_url: `${siteUrl}/${locale}/termin-buchen?success=1&order=${order.id}`,
    cancel_url: `${siteUrl}/${locale}/termin-buchen?canceled=1&order=${order.id}`,
    customer_email: input.email,
    metadata: { orderId: order.id, orderNumber: order.orderNumber, locale },
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "eur",
          unit_amount: pricing.totalCents,
          product_data: {
            name: `Hausbesuch: ${pkg.titleDe}`,
            description: `Termin: ${input.date} ${input.time} – Zone: ${zone}`
          }
        }
      }
    ]
  });

  await prisma.order.update({
    where: { id: order.id },
    data: { stripeCheckoutSessionId: session.id }
  });

  return NextResponse.json({ checkoutUrl: session.url });
}
