import QRCode from "qrcode";
import {
  clearLoginFailures,
  clientKey,
  createSignedToken,
  getAuthState,
  loginPassword,
  passwordsMatch,
  pendingCookie,
  PENDING_MAX_AGE,
  recordLoginFailure,
  setPendingTotpSecret,
  tooManyLoginAttempts,
} from "@/lib/auth";
import { error, json, readJson } from "@/lib/http";
import { generateTotpSecret, totpAuthUrl } from "@/lib/totp";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const password = loginPassword();
  if (!password) return error("Login er ikke konfigureret", 503);

  const key = clientKey(request);
  if (tooManyLoginAttempts(key)) {
    return error("For mange forsøg. Prøv igen om lidt.", 429);
  }

  try {
    const body = (await readJson(request)) as { password?: unknown; rememberMe?: unknown };
    const provided = typeof body.password === "string" ? body.password : "";
    if (!provided || !passwordsMatch(provided, password)) {
      recordLoginFailure(key);
      return error("Forkert adgangskode", 401);
    }
    clearLoginFailures(key);

    const remember = body.rememberMe !== false;
    const pending = await createSignedToken("pending", PENDING_MAX_AGE, remember ? "1" : "0");
    const auth = await getAuthState();

    if (!auth.totpEnabled) {
      const secret = auth.pendingTotpSecret || generateTotpSecret();
      if (!auth.pendingTotpSecret) await setPendingTotpSecret(secret);
      const otpauthUrl = totpAuthUrl(secret);
      const qrDataUrl = await QRCode.toDataURL(otpauthUrl, { margin: 1, width: 220 });
      const response = json({
        step: "setup",
        secret,
        otpauthUrl,
        qrDataUrl,
      });
      response.headers.append("set-cookie", pendingCookie(pending));
      return response;
    }

    const response = json({ step: "totp" });
    response.headers.append("set-cookie", pendingCookie(pending));
    return response;
  } catch {
    return error("Kunne ikke logge ind", 500);
  }
}
