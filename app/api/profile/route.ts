import { requireSession } from "@/lib/auth";
import { error, json, readJson } from "@/lib/http";
import { ownerKey, updateProfile } from "@/lib/store";
import { parseHeight, parseWeeklyGoal } from "@/lib/validate";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request) {
  const denied = await requireSession(request);
  if (denied) return denied;
  try {
    const body = (await readJson(request)) as Record<string, unknown>;
    const heightCm = body.heightCm == null ? undefined : parseHeight(body.heightCm);
    const weeklyGoal = body.weeklyGoal == null ? undefined : parseWeeklyGoal(body.weeklyGoal);
    if (heightCm === null || weeklyGoal === null) return error("Ugyldige profilfelter", 400);
    const profile = await updateProfile(ownerKey(), {
      heightCm: heightCm ?? undefined,
      weeklyGoal: weeklyGoal ?? undefined,
    });
    return json(profile);
  } catch {
    return error("Kunne ikke gemme profilen", 500);
  }
}
