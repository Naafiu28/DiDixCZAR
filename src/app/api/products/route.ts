import { NextRequest, NextResponse } from "next/server";
import { INITIAL_STORE_STATE } from "@/lib/store-defaults";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const search = (searchParams.get("search") || "").toLowerCase().trim();

  let items = [...INITIAL_STORE_STATE.products];
  if (category && category !== "all") {
    items = items.filter((p) => p.category.toLowerCase() === category.toLowerCase());
  }
  if (search) {
    items = items.filter(
      (p) =>
        p.name.toLowerCase().includes(search) ||
        p.description.toLowerCase().includes(search) ||
        p.category.toLowerCase().includes(search)
    );
  }
  return NextResponse.json({ count: items.length, data: items });
}
