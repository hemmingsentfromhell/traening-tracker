import { parseAppleWorkoutPayload } from "@/lib/apple-workout";
import { error, json, readJson } from "@/lib/http";
import { saveAppleWorkout } from "@/lib/store";
import { authorizeAppleWorkoutWebhook } from "@/lib/webhook-auth";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!authorizeAppleWorkoutWebhook(request)) {
    return error("Ugyldig eller manglende webhook-token", 401);
  }
  try {
    const body = await readJson(request);
    const parsed = parseAppleWorkoutPayload(body);
    if ("error" in parsed) return error(parsed.error, 400);
    const saved = await saveAppleWorkout(parsed);
    return json({
      ok: true,
      duplicate: saved.duplicate,
      workout: saved.workout,
    });
  } catch {
    return error("Kunne ikke gemme Apple Workout", 500);
  }
}
