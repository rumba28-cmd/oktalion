import { prisma } from "@/lib/prisma";
import type { Zone } from "@prisma/client";

export type SurchargeRow = {
  code: string;
  title: string;
  kind: "fixed" | "percent";
  value: number; // cents if fixed, percent if percent
  amountCents: number;
};

function isWeekend(date: Date) {
  const d = date.getDay(); // 0 Sunday, 6 Saturday
  return d === 0 || d === 6;
}

export async function computePricing(params: {
  zone: Zone;
  startsAt: Date;
  subtotalCents: number;
  extra30?: boolean;
}): Promise<{
  subtotalCents: number;
  surchargeRows: SurchargeRow[];
  surchargeCents: number;
  totalCents: number;
}> {
  const { zone, startsAt, subtotalCents, extra30 } = params;

  const potRule =
    zone === "BERLIN"
      ? await prisma.surchargeRule.findUnique({ where: { code: "POTSDAM" } })
      : null;

  const weekendRule = isWeekend(startsAt)
    ? await prisma.surchargeRule.findUnique({ where: { code: "WEEKEND" } })
    : null;

  const extraRule = extra30
    ? await prisma.surchargeRule.findUnique({ where: { code: "EXTRA_30" } })
    : null;

  const rules = [potRule, weekendRule, extraRule].filter(
    (r) => !!r && r.active
  ) as Array<{ code: string; titleDe: string; kind: string; value: number; active: boolean }>;

  const surchargeRows: SurchargeRow[] = rules.map((r) => {
    const kind = r.kind === "percent" ? "percent" : "fixed";
    const amountCents =
      kind === "percent"
        ? Math.round((subtotalCents * r.value) / 100)
        : r.value;

    return {
      code: r.code,
      title: r.titleDe, // пока DE; позже можно локализовать
      kind,
      value: r.value,
      amountCents
    };
  });

  const surchargeCents = surchargeRows.reduce((sum, s) => sum + s.amountCents, 0);
  const totalCents = subtotalCents + surchargeCents;

  return { subtotalCents, surchargeRows, surchargeCents, totalCents };
}
