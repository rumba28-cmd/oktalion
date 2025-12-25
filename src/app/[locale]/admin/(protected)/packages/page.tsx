import { prisma } from "@/lib/prisma";
import { assertAdmin } from "@/lib/adminAuth";
import { revalidatePath } from "next/cache";

function centsToEur(cents: number) {
  return (cents / 100).toFixed(2);
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;

  const packages = await prisma.servicePackage.findMany({
    orderBy: [{ sortOrder: "asc" }, { code: "asc" }]
  });

  async function updatePackage(formData: FormData) {
    "use server";
    await assertAdmin();

    const id = String(formData.get("id") || "");
    const titleDe = String(formData.get("titleDe") || "").trim();
    const durationMin = Number(formData.get("durationMin") || 0);
    const basePriceEur = Number(String(formData.get("basePriceEur") || "0").replace(",", "."));
    const basePriceCents = Math.round(basePriceEur * 100);
    const sortOrder = Number(formData.get("sortOrder") || 0);
    const active = formData.get("active") === "on";

    if (!id) throw new Error("Missing id");
    if (!titleDe || titleDe.length < 2) throw new Error("Bad titleDe");
    if (!Number.isFinite(durationMin) || durationMin < 30) throw new Error("Bad durationMin");
    if (!Number.isFinite(basePriceCents) || basePriceCents < 0) throw new Error("Bad price");
    if (!Number.isFinite(sortOrder)) throw new Error("Bad sortOrder");

    await prisma.servicePackage.update({
      where: { id },
      data: {
        titleDe,
        durationMin,
        basePriceCents,
        sortOrder,
        active
      }
    });

    revalidatePath(`/${locale}/admin/packages`);
    revalidatePath(`/${locale}/leistungen`);
    revalidatePath(`/${locale}/termin-buchen`);
  }

  return (
    <div className="grid gap-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Packages</h1>
        <div className="text-sm text-zinc-700">Edit → Save (prices include VAT, gross)</div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full text-sm">
          <thead className="bg-zinc-50 text-left">
            <tr>
              <th className="p-3">Code</th>
              <th className="p-3">Title (DE)</th>
              <th className="p-3">Duration (min)</th>
              <th className="p-3">Price (€)</th>
              <th className="p-3">Sort</th>
              <th className="p-3">Active</th>
              <th className="p-3"></th>
            </tr>
          </thead>
          <tbody>
            {packages.map((p) => (
              <tr key={p.id} className="border-t align-top">
                <td className="p-3 font-semibold">{p.code}</td>

                <td className="p-3">
                  <form action={updatePackage} className="grid gap-2">
                    <input type="hidden" name="id" value={p.id} />

                    <input
                      className="w-full rounded-md border p-2"
                      name="titleDe"
                      defaultValue={p.titleDe}
                      required
                    />

                    <div className="grid grid-cols-2 gap-2">
                      <input
                        className="w-full rounded-md border p-2"
                        name="durationMin"
                        type="number"
                        min={30}
                        step={5}
                        defaultValue={p.durationMin}
                        required
                      />
                      <input
                        className="w-full rounded-md border p-2"
                        name="basePriceEur"
                        type="number"
                        min={0}
                        step="0.01"
                        defaultValue={centsToEur(p.basePriceCents)}
                        required
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <input
                        className="w-full rounded-md border p-2"
                        name="sortOrder"
                        type="number"
                        step={1}
                        defaultValue={p.sortOrder}
                        required
                      />

                      <label className="flex items-center gap-2 rounded-md border p-2">
                        <input name="active" type="checkbox" defaultChecked={p.active} />
                        Active
                      </label>
                    </div>

                    <button className="w-fit rounded-md bg-zinc-900 px-3 py-2 text-white">
                      Save
                    </button>
                  </form>
                </td>

                <td className="p-3">{p.durationMin}</td>
                <td className="p-3">{centsToEur(p.basePriceCents)} €</td>
                <td className="p-3">{p.sortOrder}</td>
                <td className="p-3">{p.active ? "yes" : "no"}</td>
                <td className="p-3 text-xs text-zinc-500">
                  ID: {p.id}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="text-sm text-zinc-600">
        Подсказка: после сохранения мы делаем revalidate для страниц услуг и бронирования.
      </div>
    </div>
  );
}
