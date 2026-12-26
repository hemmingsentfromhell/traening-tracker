import { getDay, type DayPlan, type Exercise } from "./program";
import type { PreviousSet, SessionProgress, SetLog, StrengthPoint } from "./types";

export function emptySet(exercise: Exercise): SetLog {
  return {
    kg: null,
    reps: exercise.repsMin ?? null,
    seconds: exercise.secondsMin ?? null,
    done: false,
  };
}

export function emptyProgress(day: DayPlan): SessionProgress {
  const exercises: SessionProgress["exercises"] = {};
  for (const exercise of day.exercises) {
    exercises[exercise.id] = {
      sets: Array.from({ length: exercise.sets }, () => emptySet(exercise)),
    };
  }
  return {
    warmupDone: false,
    cardioDone: false,
    intervalsDone: false,
    stretchDone: false,
    exercises,
  };
}

export function countSteps(day: DayPlan, progress: SessionProgress): { done: number; total: number } {
  let done = 0;
  let total = 0;
  total += 1;
  if (progress.warmupDone) done += 1;
  for (const exercise of day.exercises) {
    const sets = progress.exercises[exercise.id]?.sets ?? [];
    total += exercise.sets;
    done += sets.filter((set) => set.done).length;
  }
  if (day.intervals) {
    total += 1;
    if (progress.intervalsDone) done += 1;
  }
  if (day.cardio) {
    total += 1;
    if (progress.cardioDone) done += 1;
  }
  if (day.stretch) {
    total += 1;
    if (progress.stretchDone) done += 1;
  }
  return { done, total };
}

export function readyForMoreWeight(exercise: Exercise, sets: SetLog[]): boolean {
  if (exercise.kind !== "weighted" || exercise.repsMax == null) return false;
  if (sets.length < exercise.sets) return false;
  return sets.every((set) => set.done && (set.reps ?? 0) >= exercise.repsMax!);
}

export function estimated1Rm(kg: number, reps: number): number {
  if (reps <= 1) return kg;
  return Math.round(kg * (1 + reps / 30) * 10) / 10;
}

export function bestSet(sets: PreviousSet[]): PreviousSet | null {
  const weighted = sets.filter((set) => set.kg != null && (set.reps ?? 0) > 0);
  if (weighted.length === 0) return sets[0] ?? null;
  return weighted.reduce((best, set) => {
    const bestScore = (best.kg ?? 0) * (1 + (best.reps ?? 0) / 30);
    const score = (set.kg ?? 0) * (1 + (set.reps ?? 0) / 30);
    return score > bestScore ? set : best;
  });
}

export function strengthFromSets(date: string, sets: SetLog[]): StrengthPoint {
  const completed = sets.filter((set) => set.done);
  const maxKg = completed.reduce<number | null>((max, set) => {
    if (set.kg == null) return max;
    return max == null ? set.kg : Math.max(max, set.kg);
  }, null);
  const best = bestSet(completed);
  const estimated =
    best?.kg != null && best.reps != null ? estimated1Rm(best.kg, best.reps) : null;
  const volume = completed.reduce((sum, set) => sum + (set.kg ?? 0) * (set.reps ?? 0), 0);
  return { date, maxKg, estimated1Rm: estimated, volume };
}

export function normalizeProgress(dayId: number, raw: unknown): SessionProgress {
  const day = getDay(dayId);
  if (!day) throw new Error("unknown day");
  const base = emptyProgress(day);
  if (!raw || typeof raw !== "object") return base;
  const input = raw as Partial<SessionProgress>;
  base.warmupDone = Boolean(input.warmupDone);
  base.cardioDone = Boolean(input.cardioDone);
  base.intervalsDone = Boolean(input.intervalsDone);
  base.stretchDone = Boolean(input.stretchDone);
  for (const exercise of day.exercises) {
    const incoming = input.exercises?.[exercise.id]?.sets;
    if (!Array.isArray(incoming)) continue;
    base.exercises[exercise.id] = {
      sets: Array.from({ length: exercise.sets }, (_, index) => {
        const set = incoming[index] ?? {};
        return {
          kg: clampNumber(set.kg, 0, 500),
          reps: clampInt(set.reps, 0, 100),
          seconds: clampInt(set.seconds, 0, 600),
          done: Boolean(set.done),
        };
      }),
    };
  }
  return base;
}

function clampNumber(value: unknown, min: number, max: number): number | null {
  if (value == null || value === "") return null;
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n)) return null;
  return Math.min(max, Math.max(min, Math.round(n * 10) / 10));
}

function clampInt(value: unknown, min: number, max: number): number | null {
  if (value == null || value === "") return null;
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n)) return null;
  return Math.min(max, Math.max(min, Math.round(n)));
}

export function bmi(weightKg: number, heightCm: number): number {
  const meters = heightCm / 100;
  return Math.round((weightKg / (meters * meters)) * 10) / 10;
}
