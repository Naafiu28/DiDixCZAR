import { backend } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const store = backend();
  try {
    await store.load();
    return Response.json({ status: "ok", storage: store.kind });
  } catch (error) {
    console.error(error);
    return Response.json({ status: "down", storage: store.kind }, { status: 503 });
  }
}
