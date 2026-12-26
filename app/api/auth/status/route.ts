import { getAuthState, hasValidSession } from "@/lib/auth";
import { json } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await getAuthState();
  return json({
    authenticated: await hasValidSession(request),
    totpEnabled: auth.totpEnabled,
  });
}
