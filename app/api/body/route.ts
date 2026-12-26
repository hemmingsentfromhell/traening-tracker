import { requireSession } from "@/lib/auth";
import { error, json, readJson } from "@/lib/http";
import { addBodyLog, ownerKey } from "@/lib/store";
import { parseDate, parseNote, parseOptionalNumber, parseWeight } from "@/lib/validate";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const denied = await requireSession(request);
  if (denied) return denied;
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
    const log = await addBodyLog(ownerKey(), {
      loggedOn,
      weightKg,
      muscleMassKg,
      bodyFatPct,
      note,
    });
    return json(log, 201);
  } catch {
    return error("Kunne ikke gemme målingen", 500);
  }
}
