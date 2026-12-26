import { requireIdentity } from "@/cursor/identity";
import { error, json, readJson } from "@/lib/http";
import { deleteBodyLog, ownerKey, updateBodyLog } from "@/lib/store";
import { parseDate, parseId, parseNote, parseOptionalNumber, parseWeight } from "@/lib/validate";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;
  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) return error("Ugyldigt id", 400);
  try {
    const body = (await readJson(request)) as Record<string, unknown>;
    const loggedOn = parseDate(body.loggedOn);
    const weightKg = parseWeight(body.weightKg);
    const muscleMassKg = parseOptionalNumber(body.muscleMassKg, 10, 150);
    const bodyFatPct = parseOptionalNumber(body.bodyFatPct, 3, 70);
    const note = parseNote(body.note);
    if (!loggedOn || weightKg == null || muscleMassKg === undefined || bodyFatPct === undefined || note === undefined) {
      return error("Tjek felterne og prøv igen", 400);
    }
    const log = await updateBodyLog(ownerKey(identity), id, {
      loggedOn,
      weightKg,
      muscleMassKg,
      bodyFatPct,
      note,
    });
    if (!log) return error("Målingen blev ikke fundet", 404);
    return json(log);
  } catch {
    return error("Kunne ikke opdatere målingen", 500);
  }
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;
  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) return error("Ugyldigt id", 400);
  const ok = await deleteBodyLog(ownerKey(identity), id);
  if (!ok) return error("Målingen blev ikke fundet", 404);
  return json({ ok: true });
}
