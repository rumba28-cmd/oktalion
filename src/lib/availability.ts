import { addMinutes, format, isSaturday, isSunday, parseISO, set } from "date-fns";
import { prisma } from "@/lib/prisma";
import { Zone } from "@prisma/client";

type Slot = {
  start: string; // HH:mm
  startIso: string;
  endIso: string;
};

function dayTypeFromDate(date: Date): "WEEKDAY" | "SATURDAY" | "SUNDAY" {
  if (isSunday(date)) return "SUNDAY";
  if (isSaturday(date)) return "SATURDAY";
  return "WEEKDAY";
}

function parseStartTimes(json: string): string[] {
  try {
    const arr = JSON.parse(json);
    if (Array.isArray(arr)) return arr;
    return [];
  } catch {
    return [];
  }
}

export async function getAvailableSlots(params: {
  date: string; // YYYY-MM-DD
  zone: Zone;
  packageId: string;
}): Promise<Slot[]> {
  const day = parseISO(params.date);
  const dayType = dayTypeFromDate(day);

  const pkg = await prisma.servicePackage.findUnique({ where: { id: params.packageId } });
  if (!pkg || !pkg.active) return [];

  const wr = await prisma.workingRule.findFirst({
    where: { zone: params.zone, dayType, active: true }
  });
  if (!wr) return [];

  const startTimes = parseStartTimes(wr.startTimes);
  const duration = pkg.durationMin;
  const buffer = wr.bufferMin;

  // Load exceptions & orders overlapping that day
  const dayStart = set(day, { hours: 0, minutes: 0, seconds: 0, milliseconds: 0 });
  const dayEnd = set(day, { hours: 23, minutes: 59, seconds: 59, milliseconds: 999 });

  
  // Auto-expire old pending payments (TTL)
  const ttlMin = Number(process.env.PENDING_PAYMENT_TTL_MIN ?? "30");
  const cutoff = new Date(Date.now() - ttlMin * 60 * 1000);

  await prisma.order.updateMany({
    where: { status: "pending_payment", createdAt: { lt: cutoff } },
    data: { status: "expired" }
  });

const [exceptions, orders] = await Promise.all([
    prisma.calendarException.findMany({
      where: {
        startsAt: { lte: dayEnd },
        endsAt: { gte: dayStart }
      }
    }),
    prisma.order.findMany({
      where: {
        status: { in: ["pending_payment", "paid"] },
        serviceStartsAt: { lte: dayEnd },
        bufferEndsAt: { gte: dayStart }
      },
      select: { serviceStartsAt: true, bufferEndsAt: true }
    })
  ]);

  const blocks: Array<{ from: Date; to: Date }> = [
    ...exceptions.map((e) => ({ from: e.startsAt, to: e.endsAt })),
    ...orders.map((o) => ({ from: o.serviceStartsAt, to: o.bufferEndsAt }))
  ];

  const slots: Slot[] = [];
  for (const t of startTimes) {
    const [hh, mm] = t.split(":").map((x) => Number(x));
    const start = set(day, { hours: hh, minutes: mm, seconds: 0, milliseconds: 0 });
    const end = addMinutes(start, duration);
    const bufferEnd = addMinutes(end, buffer);

    const overlaps = blocks.some((b) => start < b.to && bufferEnd > b.from);
    if (overlaps) continue;

    slots.push({
      start: format(start, "HH:mm"),
      startIso: start.toISOString(),
      endIso: end.toISOString()
    });
  }

  return slots;
}