import { createHash, timingSafeEqual } from "node:crypto";

const LOCAL_DEV_WEBHOOK_TOKEN = "local-dev-apple-workout-token";

function publishedApp(): boolean {
  return (process.env.CURSOR_APP_ID?.trim() ?? "") !== "";
}

export function appleWorkoutWebhookToken(): string | null {
  const fromEnv = process.env.APPLE_WORKOUT_WEBHOOK_TOKEN?.trim() ?? "";
  if (fromEnv) return fromEnv;
  if (publishedApp()) return null;
  return LOCAL_DEV_WEBHOOK_TOKEN;
}

function digest(value: string): Buffer {
  return createHash("sha256").update(value).digest();
}

function tokensMatch(provided: string, expected: string): boolean {
  return timingSafeEqual(digest(provided), digest(expected));
}

export function readWebhookToken(request: Request): string | null {
  const headerToken = request.headers.get("x-webhook-token")?.trim() ?? "";
  if (headerToken) return headerToken;
  const authorization = request.headers.get("authorization")?.trim() ?? "";
  const match = /^Bearer\s+(.+)$/i.exec(authorization);
  const bearer = match?.[1]?.trim() ?? "";
  return bearer || null;
}

export function authorizeAppleWorkoutWebhook(request: Request): boolean {
  const expected = appleWorkoutWebhookToken();
  const provided = readWebhookToken(request);
  if (!expected || !provided) return false;
  return tokensMatch(provided, expected);
}
