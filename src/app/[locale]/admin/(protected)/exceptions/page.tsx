import { prisma } from "@/lib/prisma";
import { assertAdmin } from "@/lib/adminAuth";
import { revalidatePath } from "next/cache";

function fmt(dt: Date) {
  return dt.toLocaleString("de-DE", { year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" });
}

function toDatetimeLocalValue(d: Date) {
  // yyyy-MM-ddTHH:mm (local)
  const pad = (n: number) => String(n).padStart(2, "0");
  const yyyy = d.getFullYear();
  const mm = pad(d.getMonth() + 1);
  const dd = pad(d.getDate());
  const hh = pad(d.getHours());
  const mi = pad(d.getMinutes());
  return `${yyyy}-${mm}-${dd}T${hh}:${mi}`;
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;

  const items = await prisma.calendarException.findMany({
    orderBy: { startsAt: "desc" },
    take: 50
  });

  async function createException(formData: FormData) {
    "use server";
    await assertAdmin();

    const startsAtStr = String(formData.get("startsAt") || "");
    const endsAtStr = String(formData.get("endsAt") || "");
    const reason = String(formData.get("reason") || "").trim() || null;

    // datetime-local приходит как "YYYY-MM-DDTHH:mm"
    const startsAt = new Date(startsAtStr);
    const endsAt = new Date(endsAtStr);

    if (!startsAtStr || !endsAtStr) throw new Error("Missing dates");
    if (Number.isNaN(startsAt.getTime()) || Number.isNaN(endsAt.getTime())) throw new Error("Bad dates");
    if (endsAt <= startsAt) throw new Error("End must be after start");

    // защитимся от случайных огромных диапазонов
    const maxHours = 24 * 60; // 60 days
    const diffHours = (endsAt.getTime() - startsAt.getTime()) / (1000 * 60 * 60);
    if (diffHours > maxHours) throw new Error("Range too large");

    await prisma.calendarException.create({
      data: { startsAt, endsAt, reason }
    });

    revalidatePath(`/${locale}/admin/exceptions`);
    revalidatePath(`/${locale}/termin-buchen`);
  }

  async function deleteException(formData: FormData) {
    "use server";
    await assertAdmin();

    const id = String(formData.get("id") || "");
    if (!id) throw new Error("Missing id");

    await prisma.calendarException.delete({ where: { id } });

    revalidatePath(`/${locale}/admin/exceptions`);
    revalidatePath(`/${locale}/termin-buchen`);
  }

  const now = new Date();
  const defaultStart = new Date(now.getTime());
  defaultStart.setMinutes(0, 0, 0);

  const defaultEnd = new Date(defaultStart.getTime());
  defaultEnd.setHours(defaultEnd.getHours() + 3);

  return (
    <div className="grid gap-4">
      <div className="grid gap-1">
        <h1 className="text-2xl font-semibold">Exceptions</h1>
        <p className="text-sm text-zinc-700">
          Блокировка календаря на диапазон времени (отпуск/занятость). <br />
          <span className="text-zinc-500">
            Примечание: сейчас исключения применяются ко всем зонам (Berlin & Potsdam), т.к. у модели нет поля zone.
          </span>
        </p>
      </div>

      <div className="rounded-lg border p-4">
        <h2 className="text-lg font-semibold">Add exception</h2>

        <form action={createException} className="mt-3 grid gap-3">
          <div className="grid gap-3 md:grid-cols-2">
            <label className="grid gap-1 text-sm">
              Starts at
              <input
                className="rounded-md border p-2"
                type="datetime-local"
                name="startsAt"
                defaultValue={toDatetimeLocalValue(defaultStart)}
                required
              />
            </label>

            <label className="grid gap-1 text-sm">
              Ends at
              <input
                className="rounded-md border p-2"
                type="datetime-local"
                name="endsAt"
                defaultValue={toDatetimeLocalValue(defaultEnd)}
                required
              />
            </label>
          </div>

          <label className="grid gap-1 text-sm">
            Reason (optional)
            <input className="rounded-md border p-2" name="reason" placeholder="Urlaub / Termin / etc." />
          </label>

          <button className="w-fit rounded-md bg-zinc-900 px-4 py-2 text-white">
            Save
          </button>
        </form>
      </div>

      <div className="rounded-lg border">
        <div className="flex items-center justify-between gap-3 border-b bg-zinc-50 p-4">
          <div className="font-semibold">Last 50 exceptions</div>
          <div className="text-xs text-zinc-500">Newest first</div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-zinc-500">
              <tr>
                <th className="p-3">Starts</th>
                <th className="p-3">Ends</th>
                <th className="p-3">Reason</th>
                <th className="p-3">Created</th>
                <th className="p-3"></th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr>
                  <td className="p-4 text-zinc-600" colSpan={5}>
                    No exceptions yet.
                  </td>
                </tr>
              ) : (
                items.map((e) => (
                  <tr key={e.id} className="border-t">
                    <td className="p-3 whitespace-nowrap">{fmt(e.startsAt)}</td>
                    <td className="p-3 whitespace-nowrap">{fmt(e.endsAt)}</td>
                    <td className="p-3">{e.reason ?? <span className="text-zinc-400">—</span>}</td>
                    <td className="p-3 whitespace-nowrap">{fmt(e.createdAt)}</td>
                    <td className="p-3">
                      <form action={deleteException}>
                        <input type="hidden" name="id" value={e.id} />
                        <button className="rounded-md border px-3 py-1 text-xs hover:bg-zinc-50">
                          Delete
                        </button>
                      </form>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t p-3 text-xs text-zinc-500">
          Любое пересечение слота с exception будет скрывать этот слот (см. availability-логику).
        </div>
      </div>
    </div>
  );
}
