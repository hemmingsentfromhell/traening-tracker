import { requireIdentity } from "@/cursor/identity";
import { error, json, readJson } from "@/lib/http";
import { getSession, ownerKey, saveProgress } from "@/lib/store";
import { parseId } from "@/lib/validate";

export const dynamic = "force-dynamic";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;
  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) return error("Ugyldigt id", 400);
  const session = await getSession(ownerKey(identity), id);
  if (!session) return error("Træningen blev ikke fundet", 404);
  return json(session);
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;
  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) return error("Ugyldigt id", 400);
  try {
    const body = (await readJson(request)) as { progress?: unknown };
    const session = await saveProgress(ownerKey(identity), id, body.progress);
    return json(session);
  } catch (err) {
    const status = typeof err === "object" && err && "status" in err ? Number(err.status) : 500;
    if (status === 404) return error("Træningen blev ikke fundet", 404);
    if (status === 409) return error("Træningen er allerede afsluttet", 409);
    return error("Kunne ikke gemme træningen", 500);
  }
}
