import {
  createSignedToken,
  enableTotp,
  getAuthState,
  hasValidPending,
  REMEMBER_MAX_AGE,
  sessionCookie,
  clearCookie,
  PENDING_COOKIE,
} from "@/lib/auth";
import { error, json, readJson } from "@/lib/http";
import { verifyTotp } from "@/lib/totp";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const pending = await hasValidPending(request);
  if (!pending) return error("Start login igen", 401);

  try {
    const body = (await readJson(request)) as { code?: unknown };
    const code = typeof body.code === "string" ? body.code : "";
    const auth = await getAuthState();
    const secret = auth.totpEnabled ? auth.totpSecret : auth.pendingTotpSecret;
    if (!secret || !verifyTotp(secret, code)) {
      return error("Ugyldig Authenticator-kode", 401);
    }
    if (!auth.totpEnabled) await enableTotp(secret);

    const maxAge = pending.remember ? REMEMBER_MAX_AGE : null;
    const token = await createSignedToken("session", pending.remember ? REMEMBER_MAX_AGE : 12 * 60 * 60);
    const response = json({ ok: true, totpEnabled: true });
    response.headers.append("set-cookie", sessionCookie(token, maxAge));
    response.headers.append("set-cookie", clearCookie(PENDING_COOKIE));
    return response;
  } catch {
    return error("Kunne ikke bekræfte koden", 500);
  }
}
