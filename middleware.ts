import { NextRequest, NextResponse } from "next/server";

const LOCALES = new Set(["de", "ru", "uk"]);

export function middleware(req: NextRequest) {
  const pathname = req.nextUrl.pathname || "/";
  const seg = pathname.split("/").filter(Boolean)[0] || "de";
  const locale = LOCALES.has(seg) ? seg : "de";

  const headers = new Headers(req.headers);
  headers.set("x-locale", locale);

  return NextResponse.next({
    request: { headers }
  });
}

export const config = {
  matcher: [
    // всё кроме _next, api и файлов
    "/((?!_next|api|.*\\..*).*)"
  ]
};
