import { requireSession } from "@/lib/auth";
import { error, json } from "@/lib/http";
import { bootstrap } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const denied = await requireSession(request);
  if (denied) return denied;
  try {
    return json(await bootstrap());
  } catch {
    return error("Kunne ikke hente data", 500);
  }
}
