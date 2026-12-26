import { requireSession } from "@/lib/auth";
import { error, json } from "@/lib/http";
import { completeSession, ownerKey } from "@/lib/store";
import { parseId } from "@/lib/validate";

export const dynamic = "force-dynamic";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const denied = await requireSession(request);
  if (denied) return denied;
  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) return error("Ugyldigt id", 400);
  try {
    const session = await completeSession(ownerKey(), id);
    return json(session);
  } catch (err) {
    const status = typeof err === "object" && err && "status" in err ? Number(err.status) : 500;
    if (status === 404) return error("Træningen blev ikke fundet", 404);
    return error("Kunne ikke afslutte træningen", 500);
  }
}
