import { sql } from "./db";
import { copenhagenToday, isoWeekFromDate } from "./dates";
import { allExercises, getDay } from "./program";
import { emptyProgress, normalizeProgress, strengthFromSets } from "./progress";
import type {
  BodyLog,
  BootstrapPayload,
  PreviousPerformance,
  Profile,
  SessionProgress,
  SessionRecord,
  StrengthPoint,
} from "./types";
import type { VerifiedIdentity } from "../cursor/identity";

type SessionRow = {
  id: string;
  day_id: number;
  status: "in_progress" | "completed";
  progress: SessionProgress | string;
  started_at: string | Date;
  completed_at: string | Date | null;
  local_date: string | Date;
  iso_year: number;
  iso_week: number;
};

type BodyRow = {
  id: string;
  logged_on: string | Date;
  weight_kg: string | number;
  muscle_mass_kg: string | number | null;
  body_fat_pct: string | number | null;
  note: string | null;
};

type ProfileRow = {
  height_cm: string | number;
  weekly_goal: number;
};

export function ownerKey(identity: VerifiedIdentity): string {
  return `${identity.stage}:${identity.sub}`;
}

function asDate(value: string | Date): string {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value).slice(0, 10);
}

function asIso(value: string | Date | null): string | null {
  if (value == null) return null;
  if (value instanceof Date) return value.toISOString();
  return new Date(value).toISOString();
}

function asNumber(value: string | number | null): number | null {
  if (value == null) return null;
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : null;
}

function parseProgress(dayId: number, value: SessionProgress | string): SessionProgress {
  const raw = typeof value === "string" ? (JSON.parse(value) as unknown) : value;
  return normalizeProgress(dayId, raw);
}

function mapSession(row: SessionRow): SessionRecord {
  return {
    id: row.id,
    dayId: Number(row.day_id),
    status: row.status,
    progress: parseProgress(Number(row.day_id), row.progress),
    startedAt: asIso(row.started_at) ?? new Date().toISOString(),
    completedAt: asIso(row.completed_at),
    localDate: asDate(row.local_date),
    isoYear: Number(row.iso_year),
    isoWeek: Number(row.iso_week),
  };
}

function mapBody(row: BodyRow): BodyLog {
  return {
    id: row.id,
    loggedOn: asDate(row.logged_on),
    weightKg: asNumber(row.weight_kg) ?? 0,
    muscleMassKg: asNumber(row.muscle_mass_kg),
    bodyFatPct: asNumber(row.body_fat_pct),
    note: row.note,
  };
}

export async function ensureUser(owner: string): Promise<Profile> {
  await sql(
    `insert into profiles (owner_key, height_cm, weekly_goal)
     values ($1, 195, 3)
     on conflict (owner_key) do nothing`,
    [owner],
  );
  const existing = await sql<{ id: string }>(
    "select id from body_logs where owner_key = $1 limit 1",
    [owner],
  );
  if (existing.length === 0) {
    await sql(
      `insert into body_logs (id, owner_key, logged_on, weight_kg, muscle_mass_kg, body_fat_pct, note)
       values ($1, $2, $3, $4, $5, $6, $7)`,
      [crypto.randomUUID(), owner, "2026-12-26", 127, null, null, "Startvægt"],
    );
  }
  const rows = await sql<ProfileRow>(
    "select height_cm, weekly_goal from profiles where owner_key = $1",
    [owner],
  );
  const row = rows[0];
  return {
    heightCm: asNumber(row?.height_cm) ?? 195,
    weeklyGoal: row?.weekly_goal ?? 3,
  };
}

export async function updateProfile(
  owner: string,
  patch: { heightCm?: number; weeklyGoal?: number },
): Promise<Profile> {
  const current = await ensureUser(owner);
  const heightCm = patch.heightCm ?? current.heightCm;
  const weeklyGoal = patch.weeklyGoal ?? current.weeklyGoal;
  await sql(
    `update profiles
     set height_cm = $2, weekly_goal = $3, updated_at = now()
     where owner_key = $1`,
    [owner, heightCm, weeklyGoal],
  );
  return { heightCm, weeklyGoal };
}

export async function getActiveSession(owner: string): Promise<SessionRecord | null> {
  const rows = await sql<SessionRow>(
    `select id, day_id, status, progress, started_at, completed_at, local_date, iso_year, iso_week
     from workout_sessions
     where owner_key = $1 and status = 'in_progress'
     limit 1`,
    [owner],
  );
  return rows[0] ? mapSession(rows[0]) : null;
}

export async function startSession(owner: string, dayId: number): Promise<SessionRecord> {
  const day = getDay(dayId);
  if (!day) throw new Error("unknown day");
  const active = await getActiveSession(owner);
  if (active) {
    if (active.dayId === dayId) return active;
    throw Object.assign(new Error("active session exists"), { status: 409, active });
  }
  const today = copenhagenToday();
  const { isoYear, isoWeek } = isoWeekFromDate(today);
  const id = crypto.randomUUID();
  const progress = emptyProgress(day);
  await sql(
    `insert into workout_sessions
      (id, owner_key, day_id, status, progress, local_date, iso_year, iso_week)
     values ($1, $2, $3, 'in_progress', $4::jsonb, $5, $6, $7)`,
    [id, owner, dayId, JSON.stringify(progress), today, isoYear, isoWeek],
  );
  const created = await getSession(owner, id);
  if (!created) throw new Error("session missing after insert");
  return created;
}

export async function getSession(owner: string, id: string): Promise<SessionRecord | null> {
  const rows = await sql<SessionRow>(
    `select id, day_id, status, progress, started_at, completed_at, local_date, iso_year, iso_week
     from workout_sessions
     where owner_key = $1 and id = $2
     limit 1`,
    [owner, id],
  );
  return rows[0] ? mapSession(rows[0]) : null;
}

export async function saveProgress(
  owner: string,
  id: string,
  progress: unknown,
): Promise<SessionRecord> {
  const session = await getSession(owner, id);
  if (!session) throw Object.assign(new Error("not found"), { status: 404 });
  if (session.status !== "in_progress") {
    throw Object.assign(new Error("session already completed"), { status: 409 });
  }
  const normalized = normalizeProgress(session.dayId, progress);
  await sql(
    `update workout_sessions
     set progress = $3::jsonb
     where owner_key = $1 and id = $2 and status = 'in_progress'`,
    [owner, id, JSON.stringify(normalized)],
  );
  const updated = await getSession(owner, id);
  if (!updated) throw new Error("session missing after save");
  return updated;
}

export async function completeSession(owner: string, id: string): Promise<SessionRecord> {
  const session = await getSession(owner, id);
  if (!session) throw Object.assign(new Error("not found"), { status: 404 });
  if (session.status === "completed") return session;
  await sql(
    `update workout_sessions
     set status = 'completed', completed_at = now()
     where owner_key = $1 and id = $2`,
    [owner, id],
  );
  const updated = await getSession(owner, id);
  if (!updated) throw new Error("session missing after complete");
  return updated;
}

export async function listHistory(owner: string, limit = 80): Promise<SessionRecord[]> {
  const rows = await sql<SessionRow>(
    `select id, day_id, status, progress, started_at, completed_at, local_date, iso_year, iso_week
     from workout_sessions
     where owner_key = $1 and status = 'completed'
     order by completed_at desc
     limit $2`,
    [owner, limit],
  );
  return rows.map(mapSession);
}

export async function listWeekSessions(
  owner: string,
  isoYear: number,
  isoWeek: number,
): Promise<SessionRecord[]> {
  const rows = await sql<SessionRow>(
    `select id, day_id, status, progress, started_at, completed_at, local_date, iso_year, iso_week
     from workout_sessions
     where owner_key = $1 and iso_year = $2 and iso_week = $3
     order by started_at asc`,
    [owner, isoYear, isoWeek],
  );
  return rows.map(mapSession);
}

export async function listBodyLogs(owner: string): Promise<BodyLog[]> {
  const rows = await sql<BodyRow>(
    `select id, logged_on, weight_kg, muscle_mass_kg, body_fat_pct, note
     from body_logs
     where owner_key = $1
     order by logged_on asc, created_at asc
     limit 500`,
    [owner],
  );
  return rows.map(mapBody);
}

export async function addBodyLog(
  owner: string,
  input: {
    loggedOn: string;
    weightKg: number;
    muscleMassKg: number | null;
    bodyFatPct: number | null;
    note: string | null;
  },
): Promise<BodyLog> {
  const id = crypto.randomUUID();
  await sql(
    `insert into body_logs (id, owner_key, logged_on, weight_kg, muscle_mass_kg, body_fat_pct, note)
     values ($1, $2, $3, $4, $5, $6, $7)`,
    [id, owner, input.loggedOn, input.weightKg, input.muscleMassKg, input.bodyFatPct, input.note],
  );
  const rows = await sql<BodyRow>(
    `select id, logged_on, weight_kg, muscle_mass_kg, body_fat_pct, note
     from body_logs where owner_key = $1 and id = $2`,
    [owner, id],
  );
  return mapBody(rows[0]);
}

export async function updateBodyLog(
  owner: string,
  id: string,
  input: {
    loggedOn: string;
    weightKg: number;
    muscleMassKg: number | null;
    bodyFatPct: number | null;
    note: string | null;
  },
): Promise<BodyLog | null> {
  const existing = await sql<{ id: string }>(
    "select id from body_logs where owner_key = $1 and id = $2",
    [owner, id],
  );
  if (existing.length === 0) return null;
  await sql(
    `update body_logs
     set logged_on = $3, weight_kg = $4, muscle_mass_kg = $5, body_fat_pct = $6, note = $7, updated_at = now()
     where owner_key = $1 and id = $2`,
    [owner, id, input.loggedOn, input.weightKg, input.muscleMassKg, input.bodyFatPct, input.note],
  );
  const rows = await sql<BodyRow>(
    `select id, logged_on, weight_kg, muscle_mass_kg, body_fat_pct, note
     from body_logs where owner_key = $1 and id = $2`,
    [owner, id],
  );
  return rows[0] ? mapBody(rows[0]) : null;
}

export async function deleteBodyLog(owner: string, id: string): Promise<boolean> {
  const existing = await sql<{ id: string }>(
    "select id from body_logs where owner_key = $1 and id = $2",
    [owner, id],
  );
  if (existing.length === 0) return false;
  await sql("delete from body_logs where owner_key = $1 and id = $2", [owner, id]);
  return true;
}

function previousFromHistory(history: SessionRecord[]): Record<string, PreviousPerformance> {
  const previous: Record<string, PreviousPerformance> = {};
  for (const session of history) {
    for (const exercise of allExercises()) {
      if (previous[exercise.id]) continue;
      const sets = session.progress.exercises[exercise.id]?.sets;
      if (!sets || !sets.some((set) => set.done)) continue;
      previous[exercise.id] = {
        date: session.localDate,
        sets: sets.map((set) => ({ kg: set.kg, reps: set.reps, seconds: set.seconds })),
      };
    }
  }
  return previous;
}

function strengthFromHistory(history: SessionRecord[]): Record<string, StrengthPoint[]> {
  const chronological = [...history].reverse();
  const byExercise: Record<string, StrengthPoint[]> = {};
  for (const exercise of allExercises()) {
    if (exercise.kind !== "weighted") continue;
    byExercise[exercise.id] = [];
  }
  for (const session of chronological) {
    for (const exercise of allExercises()) {
      if (exercise.kind !== "weighted") continue;
      const sets = session.progress.exercises[exercise.id]?.sets;
      if (!sets || !sets.some((set) => set.done && set.kg != null)) continue;
      byExercise[exercise.id].push(strengthFromSets(session.localDate, sets));
    }
  }
  return byExercise;
}

export async function bootstrap(identity: VerifiedIdentity): Promise<BootstrapPayload> {
  const owner = ownerKey(identity);
  const profile = await ensureUser(owner);
  const today = copenhagenToday();
  const { isoYear, isoWeek } = isoWeekFromDate(today);
  const [activeSession, weekSessions, history, bodyLogs] = await Promise.all([
    getActiveSession(owner),
    listWeekSessions(owner, isoYear, isoWeek),
    listHistory(owner),
    listBodyLogs(owner),
  ]);
  return {
    viewerName: identity.kind === "person" ? identity.name : identity.name,
    simulated: identity.simulated,
    profile,
    activeSession,
    weekSessions,
    history,
    bodyLogs,
    previousByExercise: previousFromHistory(history),
    strengthByExercise: strengthFromHistory(history),
    today,
    isoYear,
    isoWeek,
  };
}
