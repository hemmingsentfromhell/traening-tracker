import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { sql } from "./db";

export const SESSION_COOKIE = "traening_session";
export const PENDING_COOKIE = "traening_pending";
export const REMEMBER_MAX_AGE = 90 * 24 * 60 * 60;
export const APP_OWNER = "app:owner";

const LOCAL_DEV_PASSWORD = "local-dev-login-password";
const PENDING_MAX_AGE = 10 * 60;
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX_FAILURES = 8;

type AuthRow = {
  totp_secret: string | null;
  totp_enabled: boolean;
  pending_totp_secret: string | null;
  session_secret: string | null;
};

const rateLimit = globalThis as unknown as {
  loginFailures?: Map<string, { count: number; resetAt: number }>;
};

function publishedApp(): boolean {
  return (process.env.CURSOR_APP_ID?.trim() ?? "") !== "";
}

export function loginPassword(): string | null {
  const fromEnv = process.env.APP_LOGIN_PASSWORD?.trim() ?? "";
  if (fromEnv) return fromEnv;
  if (publishedApp()) return null;
  return LOCAL_DEV_PASSWORD;
}

function digest(value: string): Buffer {
  return createHash("sha256").update(value).digest();
}

export function passwordsMatch(provided: string, expected: string): boolean {
  return timingSafeEqual(digest(provided), digest(expected));
}

export function clientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip")?.trim() || "local";
}

export function tooManyLoginAttempts(key: string): boolean {
  rateLimit.loginFailures ??= new Map();
  const current = rateLimit.loginFailures.get(key);
  if (!current) return false;
  if (Date.now() > current.resetAt) {
    rateLimit.loginFailures.delete(key);
    return false;
  }
  return current.count >= RATE_MAX_FAILURES;
}

export function recordLoginFailure(key: string): void {
  rateLimit.loginFailures ??= new Map();
  const current = rateLimit.loginFailures.get(key);
  if (!current || Date.now() > current.resetAt) {
    rateLimit.loginFailures.set(key, { count: 1, resetAt: Date.now() + RATE_WINDOW_MS });
    return;
  }
  current.count += 1;
}

export function clearLoginFailures(key: string): void {
  rateLimit.loginFailures?.delete(key);
}

async function readAuth(): Promise<AuthRow> {
  await sql(`insert into auth_state (id) values ('app') on conflict (id) do nothing`);
  const rows = await sql<AuthRow>(
    `select totp_secret, totp_enabled, pending_totp_secret, session_secret
     from auth_state where id = 'app'`,
  );
  return (
    rows[0] ?? {
      totp_secret: null,
      totp_enabled: false,
      pending_totp_secret: null,
      session_secret: null,
    }
  );
}

export async function getSessionSecret(): Promise<string> {
  const fromEnv = process.env.APP_SESSION_SECRET?.trim() ?? "";
  if (fromEnv) return fromEnv;
  const auth = await readAuth();
  if (auth.session_secret) return auth.session_secret;
  const generated = randomBytes(32).toString("hex");
  await sql(
    `update auth_state
     set session_secret = coalesce(session_secret, $1), updated_at = now()
     where id = 'app'`,
    [generated],
  );
  const stored = await readAuth();
  if (!stored.session_secret) throw new Error("session secret missing");
  return stored.session_secret;
}

export async function getAuthState(): Promise<{ totpEnabled: boolean; totpSecret: string | null; pendingTotpSecret: string | null }> {
  const auth = await readAuth();
  return {
    totpEnabled: Boolean(auth.totp_enabled && auth.totp_secret),
    totpSecret: auth.totp_secret,
    pendingTotpSecret: auth.pending_totp_secret,
  };
}

export async function setPendingTotpSecret(secret: string): Promise<void> {
  await readAuth();
  await sql(
    `update auth_state set pending_totp_secret = $1, updated_at = now() where id = 'app'`,
    [secret],
  );
}

export async function enableTotp(secret: string): Promise<void> {
  await sql(
    `update auth_state
     set totp_secret = $1, totp_enabled = true, pending_totp_secret = null, updated_at = now()
     where id = 'app'`,
    [secret],
  );
}

function sign(secret: string, payload: string): string {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

function signaturesMatch(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

export async function createSignedToken(kind: "session" | "pending", maxAgeSec: number, extra = ""): Promise<string> {
  const secret = await getSessionSecret();
  const exp = Math.floor(Date.now() / 1000) + maxAgeSec;
  const payload = `${kind}.${exp}.${extra}`;
  return `${payload}.${sign(secret, payload)}`;
}

export async function readSignedToken(
  token: string | undefined,
  kind: "session" | "pending",
): Promise<{ extra: string } | null> {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length < 4) return null;
  const signature = parts.pop() ?? "";
  const payload = parts.join(".");
  const [tokenKind, expRaw, ...extraParts] = parts;
  if (tokenKind !== kind) return null;
  const exp = Number(expRaw);
  if (!Number.isFinite(exp) || exp * 1000 < Date.now()) return null;
  const secret = await getSessionSecret();
  if (!signaturesMatch(signature, sign(secret, payload))) return null;
  return { extra: extraParts.join(".") };
}

export function readCookie(request: Request, name: string): string | undefined {
  const header = request.headers.get("cookie") ?? "";
  for (const part of header.split(";")) {
    const [rawName, ...rest] = part.trim().split("=");
    if (rawName === name) return decodeURIComponent(rest.join("="));
  }
  return undefined;
}

export async function hasValidSession(request: Request): Promise<boolean> {
  return (await readSignedToken(readCookie(request, SESSION_COOKIE), "session")) != null;
}

export async function hasValidPending(request: Request): Promise<{ remember: boolean } | null> {
  const parsed = await readSignedToken(readCookie(request, PENDING_COOKIE), "pending");
  if (!parsed) return null;
  return { remember: parsed.extra === "1" };
}

export function cookieSecure(): boolean {
  return publishedApp() || process.env.NODE_ENV === "production";
}

export function sessionCookie(value: string, maxAge: number | null): string {
  const parts = [
    `${SESSION_COOKIE}=${encodeURIComponent(value)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
  ];
  if (cookieSecure()) parts.push("Secure");
  if (maxAge != null) parts.push(`Max-Age=${maxAge}`);
  return parts.join("; ");
}

export function pendingCookie(value: string): string {
  const parts = [
    `${PENDING_COOKIE}=${encodeURIComponent(value)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${PENDING_MAX_AGE}`,
  ];
  if (cookieSecure()) parts.push("Secure");
  return parts.join("; ");
}

export function clearCookie(name: string): string {
  const parts = [`${name}=`, "Path=/", "HttpOnly", "SameSite=Lax", "Max-Age=0"];
  if (cookieSecure()) parts.push("Secure");
  return parts.join("; ");
}

export async function requireSession(request: Request): Promise<Response | null> {
  if (await hasValidSession(request)) return null;
  return Response.json(
    { error: "Log ind for at fortsætte" },
    { status: 401, headers: { "cache-control": "private, no-store" } },
  );
}

export { PENDING_MAX_AGE };
