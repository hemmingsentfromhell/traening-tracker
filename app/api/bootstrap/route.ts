import { requireIdentity } from "@/cursor/identity";
import { error, json } from "@/lib/http";
import { bootstrap } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;
  try {
    return json(await bootstrap(identity));
  } catch {
    return error("Kunne ikke hente data", 500);
  }
}
