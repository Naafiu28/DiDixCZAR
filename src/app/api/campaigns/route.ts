import { NextResponse } from "next/server";
import { INITIAL_STORE_STATE } from "@/lib/store-defaults";

export async function GET() {
  return NextResponse.json({
    count: INITIAL_STORE_STATE.campaigns.length,
    data: INITIAL_STORE_STATE.campaigns,
  });
}
