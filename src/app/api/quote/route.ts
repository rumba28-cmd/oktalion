import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { differenceInCalendarDays, parseISO, set } from "date-fns";
import { prisma } from "@/lib/prisma";
import { Zone } from "@prisma/client";
import { computePricing } from "@/lib/pricing";

const QuoteSchema = z.object({
  packageId: z.string().min(1),
  zone: z.enum(["BERLIN", "POTSDAM"]),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^\d{2}:\d{2}$/),
  extra30: z.boolean().optional()
});

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = QuoteSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Bad request", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const input = parsed.data;
  const zone = input.zone as Zone;

  const pkg = await prisma.servicePackage.findUnique({ where: { id: input.packageId } });
  if (!pkg || !pkg.active) return NextResponse.json({ error: "Package not found" }, { status: 404 });

  const day = parseISO(input.date);
  const [hh, mm] = input.time.split(":").map(Number);
  const startsAt = set(day, { hours: hh, minutes: mm, seconds: 0, milliseconds: 0 });

  const days = differenceInCalendarDays(startsAt, new Date());
  const widerrufNeeded = days < 14;

  const pricing = await computePricing({
    zone,
    startsAt,
    subtotalCents: pkg.basePriceCents,
    extra30: input.extra30
  });

  return NextResponse.json({
    package: {
      id: pkg.id,
      code: pkg.code,
      titleDe: pkg.titleDe,
      durationMin: pkg.durationMin
    },
    widerrufNeeded,
    pricing
  });
}
