import { prisma } from "@/lib/prisma";

function pad6(n: number) {
  return String(n).padStart(6, "0");
}

export async function allocateCustomerNumber(now = new Date()) {
  const year = now.getFullYear();
  const key = `customer_${year}`;

  const counter = await prisma.counter.upsert({
    where: { key },
    update: { value: { increment: 1 } },
    create: { key, value: 1 }
  });

  return `K-${year}-${pad6(counter.value)}`;
}

export async function getOrCreateCustomer(params: {
  email: string;
  phone?: string | null;
  name?: string | null;
}) {
  const email = params.email.trim().toLowerCase();

  // Быстрый путь: клиент уже существует
  const existing = await prisma.customer.findUnique({ where: { email } });
  if (existing) {
    // Можно мягко обновлять phone/name, если они пустые
    const needUpdate =
      (!existing.phone && params.phone) || (!existing.name && params.name);

    if (needUpdate) {
      return prisma.customer.update({
        where: { id: existing.id },
        data: {
          phone: existing.phone ?? params.phone ?? null,
          name: existing.name ?? params.name ?? null
        }
      });
    }
    return existing;
  }

  // Новый клиент => выдаём Kundennummer
  const customerNumber = await allocateCustomerNumber();

  return prisma.customer.create({
    data: {
      customerNumber,
      email,
      phone: params.phone ?? null,
      name: params.name ?? null
    }
  });
}
