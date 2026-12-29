import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { customerName, phone, address, deliveryZone, paymentMethod, totalAmount, items } = body;
    if (!customerName || !phone || !address || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: "Missing required order fields." }, { status: 400 });
    }
    const orderCode = `DX-${Math.floor(100000 + Math.random() * 900000)}`;
    return NextResponse.json(
      {
        status: "CONFIRMED",
        orderCode,
        customerName,
        phone,
        address,
        deliveryZone,
        paymentMethod,
        totalAmount,
        itemCount: items.length,
        createdAt: new Date().toISOString(),
        note: process.env.DATABASE_URL
          ? "Connect Prisma client to persist directly to PostgreSQL."
          : "Demo mode: validated by Node.js API route (configure DATABASE_URL for PostgreSQL persistence).",
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }
}
