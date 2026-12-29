import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: "DiDixCZAR Node.js API",
    database: process.env.DATABASE_URL ? "postgresql" : "in-memory-demo",
  });
}
