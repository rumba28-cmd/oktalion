import fs from "node:fs/promises";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminRequest } from "@/lib/adminAuth";

export async function GET(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await ctx.params;

  const order = await prisma.order.findUnique({
    where: { id },
    select: { pdfPath: true, invoiceNumber: true, orderNumber: true }
  });

  if (!order || !order.pdfPath) {
    return NextResponse.json({ error: "PDF not found (generate it first)" }, { status: 404 });
  }

  const baseDir = path.resolve(process.env.PDF_STORAGE_DIR ?? "./storage/invoices");
  const filePath = path.resolve(order.pdfPath);

  if (!filePath.startsWith(baseDir)) {
    return NextResponse.json({ error: "Bad pdf path" }, { status: 400 });
  }

  const buf = await fs.readFile(filePath);
  const filename = `${order.invoiceNumber ?? order.orderNumber}.pdf`;

  return new NextResponse(buf, {
    headers: {
      "content-type": "application/pdf",
      "content-disposition": `attachment; filename="${filename}"`
    }
  });
}
