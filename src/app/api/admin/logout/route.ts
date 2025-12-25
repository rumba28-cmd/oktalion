import { NextRequest, NextResponse } from "next/server";
import { clearAdminCookie } from "@/lib/adminAuth";

export async function POST(req: NextRequest) {
  const form = await req.formData();
  const locale = String(form.get("locale") || "de");

  await await clearAdminCookie();
  return NextResponse.redirect(new URL(`/${locale}/admin/login`, req.url));
}
