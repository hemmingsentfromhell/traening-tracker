import { requireIdentity } from "@/cursor/identity";
import { error, json, readJson } from "@/lib/http";
import { ownerKey, startSession } from "@/lib/store";
import { parseDayId } from "@/lib/validate";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;
  try {
    const body = (await readJson(request)) as { dayId?: unknown };
    const dayId = parseDayId(body.dayId);
    if (!dayId) return error("Ugyldig træningsdag", 400);
    const session = await startSession(ownerKey(identity), dayId);
    return json(session, 201);
  } catch (err) {
    const status = typeof err === "object" && err && "status" in err ? Number(err.status) : 500;
    if (status === 409) return error("Der er allerede en træning i gang", 409);
    return error("Kunne ikke starte træningen", 500);
  }
}
