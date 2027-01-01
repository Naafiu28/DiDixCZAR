import { backend } from "@/lib/db";
import { refuse } from "@/lib/guard";
import { OrderProblem } from "@/lib/shop";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return Response.json({ field: "lines", message: "The order could not be read." }, { status: 400 });
  try {
    return Response.json(await backend().order(body), { status: 201 });
  } catch (error) {
    if (error instanceof OrderProblem) return Response.json({ field: error.field, message: error.message }, { status: error.field === "lines" ? 409 : 400 });
    throw error;
  }
}

export async function GET(request: Request) {
  return refuse(request) ?? Response.json(await backend().orders());
}
