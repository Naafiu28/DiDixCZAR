import { backend } from "@/lib/db";
import { refuse } from "@/lib/guard";
import { checkStore } from "@/lib/shop";

export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json(await backend().load());
}

export async function PUT(request: Request) {
  const no = refuse(request);
  if (no) return no;
  const body = await request.json().catch(() => null);
  const next = checkStore(body?.store);
  const base = checkStore(body?.base);
  const problem = next.problem ?? base.problem;
  if (problem || !next.store || !base.store) return Response.json({ message: problem }, { status: 400 });
  return Response.json(await backend().save(next.store, base.store));
}
