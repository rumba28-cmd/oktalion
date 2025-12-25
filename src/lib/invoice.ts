import { prisma } from "@/lib/prisma";

export async function allocateInvoiceNumber(paidAt: Date) {
  const year = paidAt.getFullYear();
  const key = `invoice_${year}`;

  // atomic increment
  const counter = await prisma.counter.upsert({
    where: { key },
    update: { value: { increment: 1 } },
    create: { key, value: 1 }
  });

  const seq = counter.value; // 1..n
  const padded = String(seq).padStart(6, "0");
  return `R-${year}-${padded}`;
}