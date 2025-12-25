import { prisma } from "@/lib/prisma";
import { assertAdmin } from "@/lib/adminAuth";
import { revalidatePath } from "next/cache";

const ZONES = ["BERLIN", "POTSDAM"] as const;
const DAY_TYPES = ["WEEKDAY", "SATURDAY", "SUNDAY"] as const;

type Zone = (typeof ZONES)[number];
type DayType = (typeof DAY_TYPES)[number];

function normalizeTime(t: string) {
  const s = t.trim();
  if (!/^\d{2}:\d{2}$/.test(s)) return null;
  const [hh, mm] = s.split(":").map(Number);
  if (hh < 0 || hh > 23 || mm < 0 || mm > 59) return null;
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

function parseTimes(input: string) {
  // accept: "10:00, 13:00, 16:00" OR lines
  const raw = input
    .split(/[\n,;]+/g)
    .map((x) => x.trim())
    .filter(Boolean);

  const out: string[] = [];
  for (const r of raw) {
    const n = normalizeTime(r);
    if (!n) continue;
    out.push(n);
  }

  // unique + sort
  const uniq = Array.from(new Set(out));
  uniq.sort((a, b) => a.localeCompare(b));
  return uniq;
}

function toTextareaValue(json: string | null | undefined) {
  try {
    const arr = JSON.parse(json || "[]");
    if (!Array.isArray(arr)) return "";
    return arr.join("\n");
  } catch {
    return "";
  }
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;

  const rules = await prisma.workingRule.findMany({
    orderBy: [{ zone: "asc" }, { dayType: "asc" }]
  });

  const byKey = new Map<string, (typeof rules)[number]>();
  for (const r of rules) byKey.set(`${r.zone}:${r.dayType}`, r);

  async function upsertRule(formData: FormData) {
    "use server";
    await assertAdmin();

    const zone = String(formData.get("zone") || "") as Zone;
    const dayType = String(formData.get("dayType") || "") as DayType;
    const bufferMin = Number(formData.get("bufferMin") || 0);
    const active = formData.get("active") === "on";

    const timesInput = String(formData.get("startTimes") || "");
    const times = parseTimes(timesInput);

    if (!ZONES.includes(zone as any)) throw new Error("Bad zone");
    if (!DAY_TYPES.includes(dayType as any)) throw new Error("Bad dayType");
    if (!Number.isFinite(bufferMin) || bufferMin < 0 || bufferMin > 240) throw new Error("Bad bufferMin");
    if (times.length === 0) throw new Error("Need at least 1 start time (HH:mm)");

    const startTimes = JSON.stringify(times);

    // unique constraint: @@unique([zone, dayType])
    await prisma.workingRule.upsert({
      where: { zone_dayType: { zone: zone as any, dayType } },
      update: { startTimes, bufferMin, active },
      create: { zone: zone as any, dayType, startTimes, bufferMin, active }
    });

    // эти страницы читают availability => workingRule
    revalidatePath(`/${locale}/admin/working-rules`);
    revalidatePath(`/${locale}/termin-buchen`);
  }

  const defaults: Record<DayType, string[]> = {
    WEEKDAY: ["10:00", "13:00", "16:00"],
    SATURDAY: ["10:00", "13:00"],
    SUNDAY: []
  };

  return (
    <div className="grid gap-4">
      <div className="grid gap-1">
        <h1 className="text-2xl font-semibold">Working rules</h1>
        <p className="text-sm text-zinc-700">
          Управление слотами и буфером между визитами. <br />
          <span className="text-zinc-500">
            startTimes хранится как JSON массив строк, например ["10:00","13:00","16:00"].
          </span>
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {ZONES.flatMap((zone) =>
          DAY_TYPES.map((dayType) => {
            const key = `${zone}:${dayType}`;
            const r = byKey.get(key);

            const defaultTimes = defaults[dayType];
            const startTimesValue =
              r?.startTimes
                ? toTextareaValue(r.startTimes)
                : defaultTimes.join("\n");

            const bufferDefault = r?.bufferMin ?? 30;

            return (
              <div key={key} className="rounded-lg border p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xs text-zinc-500">ZONE / DAY</div>
                    <div className="text-lg font-semibold">
                      {zone} — {dayType}
                    </div>
                  </div>
                  <div className="text-xs text-zinc-500">ID: {r?.id ?? "(not created yet)"}</div>
                </div>

                <form action={upsertRule} className="mt-3 grid gap-3">
                  <input type="hidden" name="zone" value={zone} />
                  <input type="hidden" name="dayType" value={dayType} />

                  <label className="grid gap-1 text-sm">
                    Start times (HH:mm) — one per line
                    <textarea
                      className="min-h-[110px] rounded-md border p-2 font-mono text-xs"
                      name="startTimes"
                      defaultValue={startTimesValue}
                      placeholder={"10:00\n13:00\n16:00"}
                    />
                  </label>

                  <div className="grid gap-3 md:grid-cols-2">
                    <label className="grid gap-1 text-sm">
                      Buffer (minutes)
                      <input
                        className="rounded-md border p-2"
                        type="number"
                        name="bufferMin"
                        min={0}
                        max={240}
                        step={5}
                        defaultValue={bufferDefault}
                        required
                      />
                    </label>

                    <label className="flex items-center gap-2 rounded-md border p-2 text-sm">
                      <input type="checkbox" name="active" defaultChecked={r?.active ?? (dayType !== "SUNDAY")} />
                      Active
                    </label>
                  </div>

                  <button className="w-fit rounded-md bg-zinc-900 px-4 py-2 text-white">
                    Save
                  </button>
                </form>

                {dayType === "SUNDAY" ? (
                  <div className="mt-3 text-xs text-zinc-500">
                    Обычно Sunday отключаем: Active=false или оставляем пустые startTimes (но пустые не дадим сохранить).
                    Если хотите закрыть день — просто снимите Active.
                  </div>
                ) : null}
              </div>
            );
          })
        )}
      </div>

      <div className="rounded-lg border bg-zinc-50 p-4 text-sm text-zinc-700">
        <div className="font-semibold">Как “закрыть” день:</div>
        <ul className="mt-2 list-disc pl-5">
          <li>Самый простой способ — снять галочку <b>Active</b>.</li>
          <li>Для отпуска/занятости на диапазон дат используем страницу <b>Exceptions</b> (следующий шаг).</li>
        </ul>
      </div>
    </div>
  );
}
