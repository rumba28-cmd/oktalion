import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const code = "POTSDAM"; // оставляем код как есть (MVP), меняем только title
  const de = "Anfahrt Berlin";
  const ru = "Выезд Берлин";
  const uk = "Виїзд Берлін";

  const existing = await prisma.surchargeRule.findUnique({ where: { code } });

  if (existing) {
    await prisma.surchargeRule.update({
      where: { code },
      data: { titleDe: de, titleRu: ru, titleUk: uk }
    });
    console.log("OK: updated SurchargeRule", code, "=>", de);
  } else {
    // если записи ещё нет — создадим (value/kind поставь как надо, если отличается)
    await prisma.surchargeRule.create({
      data: {
        code,
        titleDe: de,
        titleRu: ru,
        titleUk: uk,
        kind: "fixed",
        value: 2500,
        active: true
      }
    });
    console.log("OK: created SurchargeRule", code, "=>", de);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
