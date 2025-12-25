export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;

  return (
    <div className="grid gap-4">
      <h1 className="text-2xl font-semibold">Admin Dashboard</h1>

      <div className="grid gap-3 md:grid-cols-2">
        <a className="rounded-lg border p-4 hover:bg-zinc-50" href={`/${locale}/admin/packages`}>
          <div className="font-semibold">Packages</div>
          <div className="text-sm text-zinc-700">8 пакетов: цена, длительность, активность</div>
        </a>

        <a className="rounded-lg border p-4 hover:bg-zinc-50" href={`/${locale}/admin/surcharges`}>
          <div className="font-semibold">Surcharges</div>
          <div className="text-sm text-zinc-700">POTSDAM / WEEKEND / EXTRA_30</div>
        </a>

        <a className="rounded-lg border p-4 hover:bg-zinc-50" href={`/${locale}/admin/working-rules`}>
          <div className="font-semibold">Working rules</div>
          <div className="text-sm text-zinc-700">Слоты, weekend rules, buffer</div>
        </a>

        <a className="rounded-lg border p-4 hover:bg-zinc-50" href={`/${locale}/admin/exceptions`}>
          <div className="font-semibold">Exceptions</div>
          <div className="text-sm text-zinc-700">Отпуск/занятость</div>
        </a>

        <a className="rounded-lg border p-4 hover:bg-zinc-50" href={`/${locale}/admin/orders`}>
          <div className="font-semibold">Orders</div>
          <div className="text-sm text-zinc-700">Заказы + детали + PDF</div>
        </a>
      </div>
    </div>
  );
}
