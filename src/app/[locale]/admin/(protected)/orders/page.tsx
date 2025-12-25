import { prisma } from "@/lib/prisma";

const STATUSES = ["pending_payment", "paid", "cancelled", "expired", "refunded"] as const;
type Status = (typeof STATUSES)[number];

function eur(cents: number) {
  return (cents / 100).toFixed(2);
}

function fmt(dt: Date) {
  return dt.toLocaleString("de-DE", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  });
}

export default async function Page({
  params,
  searchParams
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ status?: string }>;
}) {
  const { locale } = await params;
  const sp = await searchParams;

  const status = sp.status && STATUSES.includes(sp.status as any) ? (sp.status as Status) : null;

  const orders = await prisma.order.findMany({
    where: status ? { status } : undefined,
    orderBy: { createdAt: "desc" },
    take: 100,
    select: {
      id: true,
      orderNumber: true,
      invoiceNumber: true,
      status: true,
      serviceStartsAt: true,
      totalCents: true,
      customerName: true,
      email: true,
      phone: true,
      zone: true,
      paidAt: true,
      pdfPath: true
    }
  });

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Orders</h1>
          <div className="text-sm text-zinc-700">Last 100 orders</div>
        </div>

        <div className="flex flex-wrap gap-2 text-sm">
          <a className={`rounded-md border px-3 py-1 ${!status ? "bg-zinc-50" : ""}`} href={`/${locale}/admin/orders`}>
            All
          </a>
          {STATUSES.map((s) => (
            <a
              key={s}
              className={`rounded-md border px-3 py-1 ${status === s ? "bg-zinc-50" : ""}`}
              href={`/${locale}/admin/orders?status=${s}`}
            >
              {s}
            </a>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full text-sm">
          <thead className="bg-zinc-50 text-left text-xs text-zinc-600">
            <tr>
              <th className="p-3">Order</th>
              <th className="p-3">Kunde</th>
              <th className="p-3">Termin</th>
              <th className="p-3">Zone</th>
              <th className="p-3">Status</th>
              <th className="p-3">Invoice</th>
              <th className="p-3">PDF</th>
              <th className="p-3">Total</th>
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 ? (
              <tr>
                <td className="p-4 text-zinc-600" colSpan={8}>
                  No orders
                </td>
              </tr>
            ) : (
              orders.map((o) => (
                <tr key={o.id} className="border-t align-top">
                  <td className="p-3">
                    <a className="underline" href={`/${locale}/admin/orders/${o.id}`}>
                      {o.orderNumber}
                    </a>
                    <div className="text-xs text-zinc-500">{o.id}</div>
                  </td>

                  <td className="p-3">
                    <div className="font-medium">{o.customerName}</div>
                    <div className="text-xs text-zinc-600">{o.email}</div>
                    <div className="text-xs text-zinc-600">{o.phone}</div>
                  </td>

                  <td className="p-3 whitespace-nowrap">{fmt(o.serviceStartsAt)}</td>
                  <td className="p-3">{o.zone}</td>
                  <td className="p-3">{o.status}</td>
                  <td className="p-3">{o.invoiceNumber ?? "—"}</td>
                  <td className="p-3">{o.pdfPath ? "yes" : "—"}</td>
                  <td className="p-3 whitespace-nowrap">{eur(o.totalCents)} €</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
