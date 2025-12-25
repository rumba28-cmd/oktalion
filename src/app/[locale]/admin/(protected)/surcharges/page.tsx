import { prisma } from "@/lib/prisma";
import { assertAdmin } from "@/lib/adminAuth";
import { revalidatePath } from "next/cache";

const ALLOWED_CODES = ["POTSDAM", "WEEKEND", "EXTRA_30"] as const;
type AllowedCode = (typeof ALLOWED_CODES)[number];

function centsToEur(cents: number) {
  return (cents / 100).toFixed(2);
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;

  const rules = await prisma.surchargeRule.findMany({
    where: { code: { in: ALLOWED_CODES as any } },
    orderBy: { code: "asc" }
  });

  // гарантируем, что в UI будут все 3 правила (если чего-то нет — создадим при первом сохранении)
  const byCode = new Map<string, (typeof rules)[number]>();
  for (const r of rules) byCode.set(r.code, r);

  async function upsertRule(formData: FormData) {
    "use server";
    await assertAdmin();

    const code = String(formData.get("code") || "") as AllowedCode;
    if (!ALLOWED_CODES.includes(code as any)) throw new Error("Bad code");

    const titleDe = String(formData.get("titleDe") || "").trim();
    const kind = String(formData.get("kind") || "").trim(); // fixed | percent
    const active = formData.get("active") === "on";

    if (titleDe.length < 2) throw new Error("Bad titleDe");
    if (kind !== "fixed" && kind !== "percent") throw new Error("Bad kind");

    let value: number;
    if (kind === "percent") {
      value = Number(formData.get("valuePercent") || 0);
      if (!Number.isFinite(value) || value < 0 || value > 200) throw new Error("Bad percent");
      value = Math.round(value); // integer %
    } else {
      const eur = Number(String(formData.get("valueEur") || "0").replace(",", "."));
      if (!Number.isFinite(eur) || eur < 0 || eur > 10000) throw new Error("Bad EUR");
      value = Math.round(eur * 100); // cents
    }

    await prisma.surchargeRule.upsert({
      where: { code },
      update: { titleDe, kind, value, active },
      create: { code, titleDe, kind, value, active }
    });

    // публичные страницы читают SurchargeRule
    revalidatePath(`/${locale}/admin/surcharges`);
    revalidatePath(`/${locale}/leistungen`);
    revalidatePath(`/${locale}/termin-buchen`);
  }

  const defaults: Array<{
    code: AllowedCode;
    titleDe: string;
    defaultKind: "fixed" | "percent";
    defaultValue: number; // cents if fixed, percent if percent
  }> = [
    { code: "POTSDAM", titleDe: "Berlin Zuschlag", defaultKind: "fixed", defaultValue: 1500 },
    { code: "WEEKEND", titleDe: "Wochenende Zuschlag", defaultKind: "percent", defaultValue: 15 },
    { code: "EXTRA_30", titleDe: "Extra 30 Minuten", defaultKind: "fixed", defaultValue: 3000 }
  ];

  return (
    <div className="grid gap-4">
      <div className="grid gap-1">
        <h1 className="text-2xl font-semibold">Surcharges</h1>
        <p className="text-sm text-zinc-700">
          Управление доплатами, которые применяются в checkout (POTSDAM / WEEKEND / EXTRA_30).
          <br />
          <span className="text-zinc-500">fixed = фикс в EUR, percent = % от базовой цены пакета.</span>
        </p>
      </div>

      <div className="grid gap-3">
        {defaults.map((d) => {
          const r = byCode.get(d.code);

          const kind = (r?.kind === "percent" ? "percent" : "fixed") as "fixed" | "percent";
          const valueFixedEur = kind === "fixed" ? centsToEur(r?.value ?? d.defaultValue) : centsToEur(d.defaultValue);
          const valuePercent = kind === "percent" ? String(r?.value ?? d.defaultValue) : String(d.defaultValue);

          return (
            <div key={d.code} className="rounded-lg border p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs text-zinc-500">CODE</div>
                  <div className="text-lg font-semibold">{d.code}</div>
                </div>

                <div className="text-xs text-zinc-500">
                  ID: {r?.id ?? "(not created yet)"}
                </div>
              </div>

              <form action={upsertRule} className="mt-3 grid gap-3">
                <input type="hidden" name="code" value={d.code} />

                <label className="grid gap-1 text-sm">
                  Title (DE)
                  <input
                    className="rounded-md border p-2"
                    name="titleDe"
                    defaultValue={r?.titleDe ?? d.titleDe}
                    required
                  />
                </label>

                <div className="grid gap-2 md:grid-cols-3">
                  <label className="grid gap-1 text-sm">
                    Kind
                    <select className="rounded-md border p-2" name="kind" defaultValue={kind}>
                      <option value="fixed">fixed (EUR)</option>
                      <option value="percent">percent (%)</option>
                    </select>
                  </label>

                  <label className="grid gap-1 text-sm">
                    Value (EUR, for fixed)
                    <input
                      className="rounded-md border p-2"
                      name="valueEur"
                      type="number"
                      step="0.01"
                      min={0}
                      defaultValue={valueFixedEur}
                    />
                  </label>

                  <label className="grid gap-1 text-sm">
                    Value (%, for percent)
                    <input
                      className="rounded-md border p-2"
                      name="valuePercent"
                      type="number"
                      step="1"
                      min={0}
                      max={200}
                      defaultValue={valuePercent}
                    />
                  </label>
                </div>

                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" name="active" defaultChecked={r?.active ?? true} />
                  Active
                </label>

                <button className="w-fit rounded-md bg-zinc-900 px-4 py-2 text-white">
                  Save
                </button>
              </form>

              <div className="mt-2 text-xs text-zinc-500">
                Подсказка: при percent value хранится как целое число процентов (например 15), при fixed — в центах.
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
