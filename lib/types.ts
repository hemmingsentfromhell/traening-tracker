import type { CardioLog } from "./cardio";

export type SetLog = {
  kg: number | null;
  reps: number | null;
  seconds: number | null;
  done: boolean;
};

export type ExerciseProgress = {
  sets: SetLog[];
};

export type SessionProgress = {
  warmupDone: boolean;
  cardioDone: boolean;
  intervalsDone: boolean;
  stretchDone: boolean;
  warmup: CardioLog;
  cardio: CardioLog;
  intervals: CardioLog;
  exercises: Record<string, ExerciseProgress>;
};

export type SessionRecord = {
  id: string;
  dayId: number;
  status: "in_progress" | "completed";
  progress: SessionProgress;
  startedAt: string;
  completedAt: string | null;
  localDate: string;
  isoYear: number;
  isoWeek: number;
};

export type BodyLog = {
  id: string;
  loggedOn: string;
  weightKg: number;
  muscleMassKg: number | null;
  bodyFatPct: number | null;
  note: string | null;
};

export type Profile = {
  heightCm: number;
  weeklyGoal: number;
};

export type PreviousSet = {
  kg: number | null;
  reps: number | null;
  seconds: number | null;
};

export type PreviousPerformance = {
  date: string;
  sets: PreviousSet[];
};

export type StrengthPoint = {
  date: string;
  maxKg: number | null;
  estimated1Rm: number | null;
  volume: number;
};

export type AppleWorkout = {
  id: string;
  source: "apple_workout";
  workoutType: string;
  durationMinutes: number | null;
  calories: number | null;
  startedAt: string;
  endedAt: string | null;
  avgHeartRate: number | null;
  distanceKm: number | null;
  notes: string | null;
  localDate: string;
  isoYear: number;
  isoWeek: number;
};

export type BootstrapPayload = {
  viewerName: string;
  simulated: boolean;
  profile: Profile;
  activeSession: SessionRecord | null;
  weekSessions: SessionRecord[];
  history: SessionRecord[];
  weekAppleWorkouts: AppleWorkout[];
  appleWorkoutHistory: AppleWorkout[];
  bodyLogs: BodyLog[];
  previousByExercise: Record<string, PreviousPerformance>;
  strengthByExercise: Record<string, StrengthPoint[]>;
  today: string;
  isoYear: number;
  isoWeek: number;
};
