import type { Metadata } from "next";
import { isAdminRequest } from "@/lib/adminAuth";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  robots: { index: false, follow: false }
};

export default async function AdminLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!(await isAdminRequest())) {
    redirect(`/${locale}/admin/login`);
  }

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-zinc-50 p-4">
        <div className="font-semibold">Admin</div>

        <nav className="flex flex-wrap gap-3 text-sm">
          <a className="underline" href={`/${locale}/admin`}>Dashboard</a>
          <a className="underline" href={`/${locale}/admin/packages`}>Packages</a>
          <a className="underline" href={`/${locale}/admin/surcharges`}>Surcharges</a>
          <a className="underline" href={`/${locale}/admin/working-rules`}>Working rules</a>
          <a className="underline" href={`/${locale}/admin/exceptions`}>Exceptions</a>
          <a className="underline" href={`/${locale}/admin/orders`}>Orders</a>
        </nav>

        <form method="post" action="/api/admin/logout">
          <input type="hidden" name="locale" value={locale} />
          <button className="rounded-md border px-3 py-2 text-sm">
            Logout
          </button>
        </form>
      </div>

      {children}
    </div>
  );
}
