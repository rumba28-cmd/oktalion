import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAvailableSlots } from "@/lib/availability";
import { Zone } from "@prisma/client";

const QuerySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  zone: z.enum(["BERLIN", "POTSDAM"]),
  packageId: z.string().min(1)
});

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const parsed = QuerySchema.safeParse({
    date: url.searchParams.get("date"),
    zone: url.searchParams.get("zone"),
    packageId: url.searchParams.get("packageId")
  });

  if (!parsed.success) {
    return NextResponse.json({ error: "Bad request", details: parsed.error.flatten() }, { status: 400 });
  }

  const slots = await getAvailableSlots({
    date: parsed.data.date,
    zone: parsed.data.zone as Zone,
    packageId: parsed.data.packageId
  });

  return NextResponse.json({ slots });
}