import { copenhagenToday, isoWeekFromDate } from "./dates";
import { parseOptionalNumber, parseWeight } from "./validate";

export type AppleWorkoutInput = {
  workoutType: string;
  durationMinutes: number | null;
  calories: number | null;
  startedAt: Date;
  endedAt: Date | null;
  avgHeartRate: number | null;
  distanceKm: number | null;
  weightKg: number | null;
  muscleMassKg: number | null;
  notes: string | null;
  localDate: string;
  isoYear: number;
  isoWeek: number;
};

const TYPE_MAX = 80;
const NOTES_MAX = 200;

export function parseFlexibleNumber(value: unknown): number | null {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  const compact = trimmed.replace(/\s+/g, "");
  const withDot =
    compact.includes(",") && !compact.includes(".")
      ? compact.replace(",", ".")
      : compact.replace(/,/g, "");
  const match = withDot.match(/-?\d+(?:\.\d+)?/);
  if (!match) return null;
  const n = Number(match[0]);
  return Number.isFinite(n) ? n : null;
}

function parseTimestamp(value: unknown): Date | null {
  if (value == null || value === "") return null;
  if (typeof value === "number" && Number.isFinite(value)) {
    const ms = value < 1e12 ? value * 1000 : value;
    const date = new Date(ms);
    return Number.isNaN(date.getTime()) ? null : date;
  }
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  const date = new Date(trimmed);
  return Number.isNaN(date.getTime()) ? null : date;
}

function parseWorkoutType(value: unknown): string {
  if (typeof value !== "string") return "Apple Workout";
  const type = value.trim().replace(/\s+/g, " ");
  if (!type) return "Apple Workout";
  return type.slice(0, TYPE_MAX);
}

function parseNotes(value: unknown): string | null {
  if (value == null || value === "") return null;
  if (typeof value !== "string") return null;
  const notes = value.trim();
  if (!notes) return null;
  return notes.slice(0, NOTES_MAX);
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

function optionalInRange(value: unknown, min: number, max: number, decimals = 1): number | null {
  const n = parseFlexibleNumber(value);
  if (n == null || n < min || n > max) return null;
  const factor = 10 ** decimals;
  return Math.round(n * factor) / factor;
}

export function parseAppleWorkoutPayload(body: unknown, now = new Date()): AppleWorkoutInput | { error: string } {
  if (body == null || typeof body !== "object" || Array.isArray(body)) {
    return { error: "Ugyldigt JSON-indhold" };
  }
  const raw = body as Record<string, unknown>;
  const startedAt = parseTimestamp(raw.startedAt) ?? now;
  const endedAt = parseTimestamp(raw.endedAt);
  if (endedAt && endedAt.getTime() < startedAt.getTime()) {
    return { error: "Sluttidspunkt ligger før start" };
  }

  let durationMinutes = optionalInRange(raw.durationMinutes, 0, 24 * 60, 1);
  if (durationMinutes == null && endedAt) {
    durationMinutes = round1((endedAt.getTime() - startedAt.getTime()) / 60000);
    if (durationMinutes < 0 || durationMinutes > 24 * 60) durationMinutes = null;
  }

  const localDate = copenhagenToday(startedAt);
  const { isoYear, isoWeek } = isoWeekFromDate(localDate);
  const weightRaw = parseFlexibleNumber(raw.weightKg);
  const muscleRaw = parseFlexibleNumber(raw.muscleMassKg);

  return {
    workoutType: parseWorkoutType(raw.workoutType),
    durationMinutes,
    calories: optionalInRange(raw.calories, 0, 20000, 0),
    startedAt,
    endedAt,
    avgHeartRate: optionalInRange(raw.avgHeartRate, 20, 250, 0),
    distanceKm: optionalInRange(raw.distanceKm, 0, 500, 2),
    weightKg: weightRaw == null ? null : parseWeight(weightRaw),
    muscleMassKg: muscleRaw == null ? null : (parseOptionalNumber(muscleRaw, 10, 150) ?? null),
    notes: parseNotes(raw.notes),
    localDate,
    isoYear,
    isoWeek,
  };
}
