import { createHash, timingSafeEqual } from "node:crypto";

const digest = (text: string) => createHash("sha256").update(text).digest();

/** Lets a request through only with the manager password from ADMIN_TOKEN. Returns the refusal, or null. */
export function refuse(request: Request): Response | null {
  const secret = process.env.ADMIN_TOKEN ?? "";
  if (secret.length < 12) return Response.json({ message: "The manager is switched off. Set ADMIN_TOKEN to 12 characters or more on the server." }, { status: 503 });
  const sent = request.headers.get("authorization")?.replace(/^Bearer /, "") ?? "";
  return timingSafeEqual(digest(sent), digest(secret)) ? null : Response.json({ message: "That password is not right." }, { status: 401 });
}
