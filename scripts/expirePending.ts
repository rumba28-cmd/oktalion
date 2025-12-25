import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const ttlMin = Number(process.env.PENDING_PAYMENT_TTL_MIN ?? "30");
  const cutoff = new Date(Date.now() - ttlMin * 60 * 1000);

  const res = await prisma.order.updateMany({
    where: { status: "pending_payment", createdAt: { lt: cutoff } },
    data: { status: "expired" }
  });

  console.log(`[expirePending] ttlMin=${ttlMin} cutoff=${cutoff.toISOString()} updated=${res.count}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
