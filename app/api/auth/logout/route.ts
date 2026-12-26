import { clearCookie, PENDING_COOKIE, SESSION_COOKIE } from "@/lib/auth";
import { json } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function POST() {
  const response = json({ ok: true });
  response.headers.append("set-cookie", clearCookie(SESSION_COOKIE));
  response.headers.append("set-cookie", clearCookie(PENDING_COOKIE));
  return response;
}
