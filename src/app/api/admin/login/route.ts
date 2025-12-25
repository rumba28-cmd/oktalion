import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { setAdminCookie } from "@/lib/adminAuth";

function timingSafeEqualStr(a: string, b: string) {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ab.length !== bb.length) return false;
  return crypto.timingSafeEqual(ab, bb);
}

export async function POST(req: NextRequest) {
  const form = await req.formData();
  const password = String(form.get("password") || "");
  const locale = String(form.get("locale") || "de");

  const expected = process.env.ADMIN_PASSWORD || "";
  const ok = expected.length > 0 && timingSafeEqualStr(password, expected);

  if (!ok) {
    return NextResponse.redirect(new URL(`/${locale}/admin/login?err=1`, req.url));
  }

  await await setAdminCookie();
  return NextResponse.redirect(new URL(`/${locale}/admin`, req.url));
}
