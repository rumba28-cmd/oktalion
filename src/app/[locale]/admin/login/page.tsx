import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin Login",
  robots: { index: false, follow: false }
};

export default async function Page({
  params,
  searchParams
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ err?: string }>;
}) {
  const { locale } = await params;
  const sp = await searchParams;

  return (
    <div className="mx-auto grid max-w-md gap-4 rounded-lg border p-6">
      <h1 className="text-xl font-semibold">Admin Login</h1>

      {sp.err ? (
        <div className="rounded-md border border-red-200 bg-red-50 p-2 text-sm text-red-900">
          Falsches Passwort
        </div>
      ) : null}

      <form className="grid gap-3" method="post" action="/api/admin/login">
        <input type="hidden" name="locale" value={locale} />
        <label className="grid gap-1 text-sm">
          Passwort
          <input
            className="rounded-md border p-2"
            type="password"
            name="password"
            autoComplete="current-password"
            required
          />
        </label>

        <button className="rounded-md bg-zinc-900 px-4 py-2 text-white">
          Einloggen
        </button>
      </form>

      <a className="text-sm underline" href={`/${locale}`}>
        ← Zurück zur Website
      </a>
    </div>
  );
}
