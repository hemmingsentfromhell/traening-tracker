export const NO_STORE = { "cache-control": "private, no-store" };

export function json(data: unknown, status = 200): Response {
  return Response.json(data, { status, headers: NO_STORE });
}

export function error(message: string, status: number): Response {
  return Response.json({ error: message }, { status, headers: NO_STORE });
}

export async function readJson(request: Request): Promise<unknown> {
  const text = await request.text();
  if (text.length > 50_000) {
    throw new Error("payload too large");
  }
  if (!text) return {};
  return JSON.parse(text) as unknown;
}
