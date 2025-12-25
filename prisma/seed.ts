import { PrismaClient, Zone } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const packages = [
    { code: "A", titleDe: "WhatsApp & Anrufe (90 Min.)", titleRu: "WhatsApp и звонки (90 мин)", titleUk: "WhatsApp та дзвінки (90 хв)", durationMin: 90, basePriceCents: 11900, sortOrder: 10 },
    { code: "B", titleDe: "Neues Smartphone startklar (bis 3 Std.)", titleRu: "Новый телефон под ключ (до 3 часов)", titleUk: "Новий телефон під ключ (до 3 годин)", durationMin: 180, basePriceCents: 21900, sortOrder: 20 },
    { code: "C", titleDe: "WLAN zu Hause (bis 2 Std.)", titleRu: "Wi‑Fi дома (до 2 часов)", titleUk: "Wi‑Fi вдома (до 2 годин)", durationMin: 120, basePriceCents: 14900, sortOrder: 30 },
    { code: "D", titleDe: "Computer + Drucker (bis 2,5 Std.)", titleRu: "Компьютер + принтер (до 2.5 часов)", titleUk: "Комп’ютер + принтер (до 2.5 годин)", durationMin: 150, basePriceCents: 17900, sortOrder: 40 },
    { code: "E", titleDe: "Digitale Sicherheit (bis 2 Std.)", titleRu: "Цифровая безопасность (до 2 часов)", titleUk: "Цифрова безпека (до 2 годин)", durationMin: 120, basePriceCents: 15900, sortOrder: 50 },
    { code: "F", titleDe: "Smart TV einrichten (90 Min.)", titleRu: "Smart TV (90 мин)", titleUk: "Smart TV (90 хв)", durationMin: 90, basePriceCents: 11900, sortOrder: 60 },

    // добавляемые вами
    { code: "G", titleDe: "Tablet einrichten (iPad/Android) (90–120 Min.)", titleRu: "Настройка планшета (iPad/Android) (90–120 мин)", titleUk: "Налаштування планшета (iPad/Android) (90–120 хв)", durationMin: 120, basePriceCents: 14900, sortOrder: 70 },
    { code: "H", titleDe: "E-Mail & Online-Konten Basics (90 Min.)", titleRu: "E‑Mail и онлайн‑аккаунты (база) (90 мин)", titleUk: "E‑mail та онлайн‑акаунти (база) (90 хв)", durationMin: 90, basePriceCents: 11900, sortOrder: 80 }
  ];

  for (const p of packages) {
    await prisma.servicePackage.upsert({
      where: { code: p.code },
      update: { ...p, active: true },
      create: { ...p, active: true }
    });
  }

  const surcharges = [
    { code: "POTSDAM", titleDe: "Anfahrt Potsdam", titleRu: "Выезд Potsdam", titleUk: "Виїзд Potsdam", kind: "fixed", value: 2500, active: true },
    { code: "WEEKEND", titleDe: "Wochenende", titleRu: "Выходной", titleUk: "Вихідний", kind: "fixed", value: 2500, active: true },
    { code: "EXTRA_30", titleDe: "Extra 30 Minuten", titleRu: "Доп. 30 минут", titleUk: "Дод. 30 хвилин", kind: "fixed", value: 2500, active: true }
  ];

  for (const s of surcharges) {
    await prisma.surchargeRule.upsert({
      where: { code: s.code },
      update: s,
      create: s
    });
  }

  const startTimes = JSON.stringify(["10:00", "13:00", "16:00"]);

  const workingRules = [
    { zone: Zone.BERLIN, dayType: "WEEKDAY", startTimes, bufferMin: 30, active: true },
    { zone: Zone.BERLIN, dayType: "SATURDAY", startTimes, bufferMin: 30, active: true },
    { zone: Zone.BERLIN, dayType: "SUNDAY", startTimes, bufferMin: 30, active: true },

    { zone: Zone.POTSDAM, dayType: "WEEKDAY", startTimes, bufferMin: 30, active: true },
    { zone: Zone.POTSDAM, dayType: "SATURDAY", startTimes, bufferMin: 30, active: true },
    { zone: Zone.POTSDAM, dayType: "SUNDAY", startTimes, bufferMin: 30, active: true }
  ];

  for (const wr of workingRules) {
    await prisma.workingRule.upsert({
      where: { zone_dayType: { zone: wr.zone, dayType: wr.dayType } },
      update: wr,
      create: wr
    });
  }

  console.log("Seed completed.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });