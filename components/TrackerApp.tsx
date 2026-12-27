"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatDecimalInput, isDecimalDraft, parseDecimal } from "@/lib/decimal";
import { addDays, formatDanishDate, mondayOfIsoWeek, WEEKDAY_LABELS } from "@/lib/dates";
import { ExerciseDemo } from "@/components/ExerciseDemo";
import { PROGRAM, getDay, type DayPlan, type Exercise } from "@/lib/program";
import { bmi, countSteps, readyForMoreWeight } from "@/lib/progress";
import {
  CARDIO_MACHINES,
  cardioSummary,
  type CardioLog,
  type CardioMachineId,
} from "@/lib/cardio";
import type {
  AppleWorkout,
  BodyLog,
  BootstrapPayload,
  SessionProgress,
  SessionRecord,
  SetLog,
} from "@/lib/types";

const APPLE_WORKOUT_WEBHOOK_URL = "https://traening-tracker.apps.grok.bot/api/webhooks/apple-workout";

type Tab = "idag" | "uge" | "fremskridt" | "program";

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...init,
    headers: {
      "content-type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  if (response.status === 401) {
    window.location.href = "/login";
    throw new Error("Log ind for at fortsætte");
  }
  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as { error?: string };
    throw new Error(body.error || "Noget gik galt");
  }
  return response.json() as Promise<T>;
}

function formatPrev(exercise: Exercise, sets: { kg: number | null; reps: number | null; seconds: number | null }[]) {
  return sets
    .map((set, index) => {
      if (exercise.kind === "timed") return `S${index + 1}: ${set.seconds ?? "–"} sek`;
      if (exercise.kind === "weighted") return `S${index + 1}: ${set.kg ?? "–"} kg × ${set.reps ?? "–"}`;
      return `S${index + 1}: ${set.reps ?? "–"} reps`;
    })
    .join(" · ");
}

export function TrackerApp() {
  const [tab, setTab] = useState<Tab>("idag");
  const [data, setData] = useState<BootstrapPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const saveTimer = useRef<number | null>(null);
  const latestProgress = useRef<SessionProgress | null>(null);

  const load = useCallback(async () => {
    const payload = await api<BootstrapPayload>("/api/bootstrap");
    setData(payload);
    latestProgress.current = payload.activeSession?.progress ?? null;
  }, []);

  useEffect(() => {
    load().catch((err: unknown) => setError(err instanceof Error ? err.message : "Kunne ikke hente data"));
  }, [load]);

  const persist = useCallback(
    async (sessionId: string, progress: SessionProgress) => {
      setSaveState("saving");
      try {
        const session = await api<SessionRecord>(`/api/sessions/${sessionId}`, {
          method: "PATCH",
          body: JSON.stringify({ progress }),
        });
        setData((current) =>
          current
            ? {
                ...current,
                activeSession: session,
                weekSessions: current.weekSessions.map((item) => (item.id === session.id ? session : item)),
              }
            : current,
        );
        setSaveState("saved");
      } catch {
        setSaveState("error");
      }
    },
    [],
  );

  const queueSave = useCallback(
    (sessionId: string, progress: SessionProgress) => {
      latestProgress.current = progress;
      setData((current) =>
        current?.activeSession
          ? { ...current, activeSession: { ...current.activeSession, progress } }
          : current,
      );
      if (saveTimer.current) window.clearTimeout(saveTimer.current);
      saveTimer.current = window.setTimeout(() => {
        void persist(sessionId, progress);
      }, 350);
    },
    [persist],
  );

  useEffect(() => {
    const flush = () => {
      const session = data?.activeSession;
      const progress = latestProgress.current;
      if (!session || !progress) return;
      void persist(session.id, progress);
    };
    const onHide = () => {
      if (document.visibilityState === "hidden") flush();
    };
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", onHide);
    return () => {
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, [data?.activeSession, persist]);

  async function startDay(dayId: number) {
    setError(null);
    try {
      if (data?.activeSession && data.activeSession.dayId !== dayId) {
        window.alert("Afslut eller fortsæt den træning, der allerede er i gang.");
        setTab("idag");
        return;
      }
      await api<SessionRecord>("/api/sessions", {
        method: "POST",
        body: JSON.stringify({ dayId }),
      });
      await load();
      setTab("idag");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Kunne ikke starte");
    }
  }

  async function finishWorkout() {
    if (!data?.activeSession) return;
    const day = getDay(data.activeSession.dayId);
    if (!day) return;
    const { done, total } = countSteps(day, data.activeSession.progress);
    if (done < total) {
      const ok = window.confirm("Ikke alle dele er krydset af. Afslut alligevel?");
      if (!ok) return;
    }
    if (saveTimer.current) window.clearTimeout(saveTimer.current);
    await persist(data.activeSession.id, data.activeSession.progress);
    await api(`/api/sessions/${data.activeSession.id}/complete`, { method: "POST" });
    await load();
    setTab("uge");
  }

  if (!data) {
    return (
      <div className="app-shell">
        <p className="muted">{error ?? "Henter din træning…"}</p>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <div className="brand">
            Trænings-
            <span>& vægttracker</span>
          </div>
          <p className="muted">4 dage · knævenligt · ret ryg</p>
        </div>
        <div className="topbar-actions">
          <div className={`save-pill ${saveState === "saved" ? "ok" : ""}`}>
            {saveState === "saving" ? "Gemmer…" : saveState === "error" ? "Ikke gemt" : saveState === "saved" ? "Gemt" : "Klar"}
          </div>
          <button
            className="secondary logout-btn"
            onClick={async () => {
              await fetch("/api/auth/logout", { method: "POST" });
              window.location.href = "/login";
            }}
          >
            Log ud
          </button>
        </div>
      </header>

      <p className="banner" style={{ marginBottom: 12 }}>
        2FA er aktiv. Sessionen huskes på denne enhed i op til 90 dage, hvis “Husk mig” var slået til.
      </p>
      {error ? <p className="error">{error}</p> : null}

      {tab === "idag" ? (
        <TodayView
          data={data}
          onStart={startDay}
          onChange={(progress) => data.activeSession && queueSave(data.activeSession.id, progress)}
          onFinish={finishWorkout}
        />
      ) : null}
      {tab === "uge" ? <WeekView data={data} onStart={startDay} /> : null}
      {tab === "fremskridt" ? <ProgressView data={data} onReload={load} /> : null}
      {tab === "program" ? <ProgramView data={data} onReload={load} onStart={startDay} /> : null}

      <nav className="nav" aria-label="Hovedmenu">
        {(
          [
            ["idag", "I dag"],
            ["uge", "Uge"],
            ["fremskridt", "Fremskridt"],
            ["program", "Program"],
          ] as const
        ).map(([id, label]) => (
          <button key={id} className={tab === id ? "on" : ""} onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </nav>
    </div>
  );
}

function TodayView({
  data,
  onStart,
  onChange,
  onFinish,
}: {
  data: BootstrapPayload;
  onStart: (dayId: number) => void;
  onChange: (progress: SessionProgress) => void;
  onFinish: () => void;
}) {
  const session = data.activeSession;
  if (!session) {
    return (
      <div className="stack">
        <div className="card">
          <h2>Dagens træning</h2>
          <p className="muted">Vælg en dag for at starte. Du kan altid genoptage, hvis telefonen låses.</p>
        </div>
        {PROGRAM.map((day) => (
          <button key={day.id} className="day-card" onClick={() => onStart(day.id)}>
            <span className="day-kicker">{day.title}</span>
            <strong>{day.focus}</strong>
            <span className="muted">{day.duration}</span>
            {day.optionalLabel ? <span className="tag">{day.optionalLabel}</span> : null}
          </button>
        ))}
      </div>
    );
  }
  const day = getDay(session.dayId);
  if (!day) return null;
  return <WorkoutView day={day} session={session} previous={data.previousByExercise} onChange={onChange} onFinish={onFinish} />;
}

function WorkoutView({
  day,
  session,
  previous,
  onChange,
  onFinish,
}: {
  day: DayPlan;
  session: SessionRecord;
  previous: BootstrapPayload["previousByExercise"];
  onChange: (progress: SessionProgress) => void;
  onFinish: () => void;
}) {
  const progress = session.progress;
  const { done, total } = countSteps(day, progress);
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);
  const [kgDrafts, setKgDrafts] = useState<Record<string, string>>({});
  const [expandedDone, setExpandedDone] = useState<Record<string, boolean>>({});

  function patch(partial: Partial<SessionProgress>) {
    onChange({ ...progress, ...partial });
  }

  function patchCardio(slot: "warmup" | "cardio" | "intervals", next: Partial<CardioLog>) {
    const current = progress[slot] ?? {
      machine: null,
      minutes: null,
      done: false,
      source: null,
      calories: null,
    };
    const log: CardioLog = {
      ...current,
      ...next,
      source: next.source ?? current.source ?? "manual",
      calories: next.calories !== undefined ? next.calories : next.minutes != null || next.machine !== undefined ? null : current.calories,
    };
    if (log.done) {
      setExpandedDone((currentDone) => ({ ...currentDone, [slot]: false }));
    }
    const doneKey = slot === "warmup" ? "warmupDone" : slot === "cardio" ? "cardioDone" : "intervalsDone";
    onChange({
      ...progress,
      [slot]: log,
      [doneKey]: log.done,
    });
  }

  function exerciseDone(exercise: Exercise) {
    const sets = progress.exercises[exercise.id]?.sets ?? [];
    return sets.length > 0 && sets.every((set) => set.done);
  }

  function updateSet(exerciseId: string, index: number, next: Partial<SetLog>) {
    const current = progress.exercises[exerciseId];
    const sets = current.sets.map((set, i) => (i === index ? { ...set, ...next } : set));
    if (sets.length > 0 && sets.every((set) => set.done)) {
      setExpandedDone((currentDone) => ({ ...currentDone, [exerciseId]: false }));
    }
    onChange({
      ...progress,
      exercises: { ...progress.exercises, [exerciseId]: { sets } },
    });
  }

  function kgDraftKey(exerciseId: string, index: number) {
    return `${exerciseId}:${index}`;
  }

  function kgInputValue(exerciseId: string, index: number, kg: number | null) {
    return kgDrafts[kgDraftKey(exerciseId, index)] ?? formatDecimalInput(kg);
  }

  function updateKg(exerciseId: string, index: number, raw: string) {
    if (!isDecimalDraft(raw)) return;
    setKgDrafts((current) => ({ ...current, [kgDraftKey(exerciseId, index)]: raw }));
    if (raw.trim() === "") {
      updateSet(exerciseId, index, { kg: null });
      return;
    }
    const parsed = parseDecimal(raw);
    if (parsed != null) updateSet(exerciseId, index, { kg: parsed });
  }

  const completedCount =
    (progress.warmup?.done ? 1 : 0) +
    day.exercises.filter((exercise) => exerciseDone(exercise)).length +
    (day.intervals && progress.intervals?.done ? 1 : 0) +
    (day.cardio && progress.cardio?.done ? 1 : 0) +
    (day.stretch && progress.stretchDone ? 1 : 0);

  return (
    <div className="stack">
      <div className="progress-wrap">
        <div className="progress-meta">
          <strong>
            {day.title}: {day.focus}
          </strong>
          <span>
            {done}/{total}
          </span>
        </div>
        <div className="progress-bar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} role="progressbar">
          <span style={{ width: `${pct}%` }} />
        </div>
      </div>

      <RestTimer />

      {renderWorkoutItems(false)}
      {completedCount > 0 ? (
        <div className="done-section">
          <div className="done-divider">Færdige øvelser ({completedCount})</div>
          {renderWorkoutItems(true)}
        </div>
      ) : null}

      <button className="primary full" onClick={onFinish}>
        Afslut træning
      </button>
    </div>
  );

  function renderWorkoutItems(completedOnly: boolean) {
    const items: ReactNode[] = [];
    const warmupDone = Boolean(progress.warmup?.done);
    if (warmupDone === completedOnly) {
      items.push(
        renderCollapsible(
          "warmup",
          day.warmup.title,
          cardioSummary(progress.warmup, day.warmup.minutes),
          warmupDone,
          <CardioCard
            key="warmup-card"
            title={day.warmup.title}
            detail={day.warmup.detail}
            log={progress.warmup}
            onChange={(next) => patchCardio("warmup", next)}
          />,
        ),
      );
    }

    if (!completedOnly && day.exercises.length > 0) {
      items.push(
        <h2 key="styrke" className="section-title">
          Styrke
        </h2>,
      );
    }

    for (const exercise of day.exercises) {
      const doneExercise = exerciseDone(exercise);
      if (doneExercise !== completedOnly) continue;
      const sets = progress.exercises[exercise.id]?.sets ?? [];
      items.push(
        renderCollapsible(
          exercise.id,
          exercise.name,
          `${sets.filter((set) => set.done).length}/${exercise.sets} sæt`,
          doneExercise,
          <ExerciseCard
            key={`${exercise.id}-card`}
            exercise={exercise}
            sets={sets}
            previous={previous[exercise.id]}
            kgInputValue={kgInputValue}
            updateKg={updateKg}
            updateSet={updateSet}
          />,
        ),
      );
    }

    if (day.intervals) {
      const intervalsDone = Boolean(progress.intervals?.done);
      if (intervalsDone === completedOnly) {
        items.push(
          renderCollapsible(
            "intervals",
            day.intervals.title,
            cardioSummary(progress.intervals, day.intervals.minutes),
            intervalsDone,
            <CardioCard
              key="intervals-card"
              title={day.intervals.title}
              detail={day.intervals.detail}
              log={progress.intervals}
              onChange={(next) => patchCardio("intervals", next)}
            />,
          ),
        );
      }
    }

    if (day.cardio) {
      const cardioDone = Boolean(progress.cardio?.done);
      if (cardioDone === completedOnly) {
        items.push(
          renderCollapsible(
            "cardio",
            day.cardio.title,
            cardioSummary(progress.cardio, day.cardio.minutes),
            cardioDone,
            <CardioCard
              key="cardio-card"
              title={day.cardio.title}
              detail={day.cardio.detail}
              log={progress.cardio}
              onChange={(next) => patchCardio("cardio", next)}
            />,
          ),
        );
      }
    }

    if (day.stretch) {
      if (progress.stretchDone === completedOnly) {
        items.push(
          renderCollapsible(
            "stretch",
            day.stretch.title,
            day.stretch.detail,
            progress.stretchDone,
            <BlockCard
              key="stretch-card"
              title={day.stretch.title}
              detail={day.stretch.detail}
              done={progress.stretchDone}
              onToggle={() => {
                const nextDone = !progress.stretchDone;
                if (nextDone) setExpandedDone((currentDone) => ({ ...currentDone, stretch: false }));
                patch({ stretchDone: nextDone });
              }}
            />,
          ),
        );
      }
    }

    return items;
  }

  function renderCollapsible(
    id: string,
    title: string,
    summary: string,
    completed: boolean,
    expanded: ReactNode,
  ) {
    if (!completed) return expanded;
    const open = Boolean(expandedDone[id]);
    return (
      <div key={id} className="stack">
        <button
          className="done-row"
          onClick={() => setExpandedDone((current) => ({ ...current, [id]: !current[id] }))}
        >
          <span>
            <strong>{title}</strong>
            <span className="muted"> · {summary}</span>
          </span>
          <span>✓</span>
        </button>
        {open ? expanded : null}
      </div>
    );
  }

}

function ExerciseCard({
  exercise,
  sets,
  previous,
  kgInputValue,
  updateKg,
  updateSet,
}: {
  exercise: Exercise;
  sets: SetLog[];
  previous: BootstrapPayload["previousByExercise"][string] | undefined;
  kgInputValue: (exerciseId: string, index: number, kg: number | null) => string;
  updateKg: (exerciseId: string, index: number, raw: string) => void;
  updateSet: (exerciseId: string, index: number, next: Partial<SetLog>) => void;
}) {
  const ready = readyForMoreWeight(exercise, sets);
  return (
    <section className="card exercise">
      <h3>{exercise.name}</h3>
      <ExerciseDemo exerciseId={exercise.id} compact />
      <p className="muted">
        {exercise.sets} sæt ×{" "}
        {exercise.kind === "timed"
          ? `${exercise.secondsMin}–${exercise.secondsMax} sek`
          : `${exercise.repsMin}${exercise.repsMax && exercise.repsMax !== exercise.repsMin ? `–${exercise.repsMax}` : ""} reps`}
        {exercise.perSide ? " pr. side" : ""}
      </p>
      {exercise.note ? <p className="note">{exercise.note}</p> : null}
      {previous ? <p className="prev">Sidst ({formatDanishDate(previous.date)}): {formatPrev(exercise, previous.sets)}</p> : null}
      {ready ? <div className="badge">Klar til +vægt næste gang!</div> : null}
      {sets.map((set, index) => (
        <div key={index} className={`set-row ${exercise.kind === "timed" || exercise.kind === "bodyweight" ? "timed" : ""}`}>
          <span className="set-label">S{index + 1}</span>
          {exercise.kind === "weighted" ? (
            <input
              className="field"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              aria-label={`${exercise.name} sæt ${index + 1} kg`}
              placeholder="kg"
              value={kgInputValue(exercise.id, index, set.kg)}
              onChange={(event) => updateKg(exercise.id, index, event.target.value)}
            />
          ) : null}
          {exercise.kind === "timed" ? (
            <input
              className="field"
              type="text"
              inputMode="numeric"
              aria-label={`${exercise.name} sæt ${index + 1} sekunder`}
              placeholder="sek"
              value={set.seconds ?? ""}
              onChange={(event) =>
                updateSet(exercise.id, index, {
                  seconds: event.target.value === "" ? null : Number(event.target.value),
                })
              }
            />
          ) : (
            <input
              className="field"
              type="text"
              inputMode="numeric"
              aria-label={`${exercise.name} sæt ${index + 1} reps`}
              placeholder="reps"
              value={set.reps ?? ""}
              onChange={(event) =>
                updateSet(exercise.id, index, {
                  reps: event.target.value === "" ? null : Number(event.target.value),
                })
              }
            />
          )}
          <button
            className={`check-btn ${set.done ? "done" : ""}`}
            aria-label={`Kryds sæt ${index + 1} af`}
            onClick={() => updateSet(exercise.id, index, { done: !set.done })}
          >
            {set.done ? "✓" : "○"}
          </button>
        </div>
      ))}
    </section>
  );
}

function CardioCard({
  title,
  detail,
  log,
  onChange,
}: {
  title: string;
  detail: string;
  log: CardioLog | undefined;
  onChange: (next: Partial<CardioLog>) => void;
}) {
  const current = log ?? { machine: null, minutes: null, done: false, source: null, calories: null };
  const [minutesDraft, setMinutesDraft] = useState(formatDecimalInput(current.minutes));

  useEffect(() => {
    setMinutesDraft(formatDecimalInput(current.minutes));
  }, [current.minutes]);

  return (
    <div className="card stack">
      <div className="check-row">
        <div>
          <strong>{title}</strong>
          <p className="muted">{detail}</p>
          {current.source === "apple_watch" ? <span className="badge badge-apple">Apple Watch</span> : null}
        </div>
        <button
          className={`check-btn ${current.done ? "done" : ""}`}
          onClick={() => onChange({ done: !current.done, source: current.source })}
          aria-label={`Kryds ${title} af`}
        >
          {current.done ? "✓" : "○"}
        </button>
      </div>
      <div className="chip-wrap">
        {CARDIO_MACHINES.map((machine) => (
          <button
            key={machine.id}
            className={`chip ${current.machine === machine.id ? "on" : ""}`}
            onClick={() =>
              onChange({
                machine: current.machine === machine.id ? null : (machine.id as CardioMachineId),
                source: "manual",
              })
            }
          >
            {machine.label}
          </button>
        ))}
      </div>
      <label>
        Minutter
        <input
          className="field"
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={minutesDraft}
          onChange={(event) => {
            const raw = event.target.value;
            if (!isDecimalDraft(raw)) return;
            setMinutesDraft(raw);
            if (raw.trim() === "") {
              onChange({ minutes: null, source: "manual" });
              return;
            }
            const parsed = parseDecimal(raw);
            if (parsed != null) onChange({ minutes: parsed, source: "manual" });
          }}
        />
      </label>
    </div>
  );
}

function BlockCard({
  title,
  detail,
  done,
  onToggle,
}: {
  title: string;
  detail: string;
  done: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="card block-card">
      <div>
        <strong>{title}</strong>
        <p className="muted">{detail}</p>
      </div>
      <button className={`check-btn ${done ? "done" : ""}`} onClick={onToggle} aria-label={`Kryds ${title} af`}>
        {done ? "✓" : "○"}
      </button>
    </div>
  );
}

function RestTimer() {
  const [preset, setPreset] = useState(90);
  const [remaining, setRemaining] = useState(90);
  const [running, setRunning] = useState(false);
  const endAt = useRef<number | null>(null);

  useEffect(() => {
    if (!running) return;
    const tick = () => {
      if (endAt.current == null) return;
      const left = Math.max(0, Math.ceil((endAt.current - Date.now()) / 1000));
      setRemaining(left);
      if (left === 0) {
        setRunning(false);
        endAt.current = null;
        if (navigator.vibrate) navigator.vibrate(200);
      }
    };
    tick();
    const id = window.setInterval(tick, 250);
    return () => window.clearInterval(id);
  }, [running]);

  function start() {
    endAt.current = Date.now() + remaining * 1000;
    setRunning(true);
  }

  function pause() {
    setRunning(false);
    endAt.current = null;
  }

  function reset(next = preset) {
    setRunning(false);
    endAt.current = null;
    setPreset(next);
    setRemaining(next);
  }

  const mm = String(Math.floor(remaining / 60)).padStart(1, "0");
  const ss = String(remaining % 60).padStart(2, "0");

  return (
    <div className="timer">
      <div className="timer-row">
        <div className="timer-time">
          {mm}:{ss}
        </div>
        {[60, 90, 120].map((value) => (
          <button key={value} className={`chip ${preset === value ? "on" : ""}`} onClick={() => reset(value)}>
            {value}s
          </button>
        ))}
      </div>
      <div className="timer-row">
        {running ? (
          <button className="secondary" onClick={pause}>
            Pause
          </button>
        ) : (
          <button className="primary" onClick={start}>
            Start pause
          </button>
        )}
        <button className="secondary" onClick={() => reset()}>
          Nulstil
        </button>
      </div>
    </div>
  );
}

function appleWorkoutSummary(workout: AppleWorkout): string {
  const parts = [
    workout.durationMinutes != null ? `${workout.durationMinutes} min` : null,
    workout.calories != null ? `${workout.calories} kcal` : null,
    workout.avgHeartRate != null ? `puls ${workout.avgHeartRate}` : null,
  ].filter(Boolean);
  return parts.join(" · ");
}

function WeekView({ data, onStart }: { data: BootstrapPayload; onStart: (dayId: number) => void }) {
  const monday = mondayOfIsoWeek(data.isoYear, data.isoWeek);
  const completedDays = new Set(
    data.weekSessions.filter((session) => session.status === "completed").map((session) => session.dayId),
  );
  const inProgressDay = data.activeSession?.dayId;
  const appleCount = data.weekAppleWorkouts.length;
  const appCount = data.weekSessions.filter((session) => session.status === "completed").length;
  const activityDays = new Set([
    ...data.weekSessions.filter((session) => session.status === "completed").map((session) => session.localDate),
    ...data.weekAppleWorkouts.map((workout) => workout.localDate),
  ]);
  const doneCount = Math.max(completedDays.size, activityDays.size);
  const goal = data.profile.weeklyGoal;
  const goalReached = doneCount >= goal;
  const [openId, setOpenId] = useState<string | null>(null);
  const historyItems = [
    ...data.history.map((session) => ({
      kind: "session" as const,
      id: session.id,
      date: session.localDate,
      sort: session.completedAt ?? session.startedAt,
      session,
    })),
    ...data.appleWorkoutHistory.map((workout) => ({
      kind: "apple" as const,
      id: workout.id,
      date: workout.localDate,
      sort: workout.startedAt,
      workout,
    })),
  ].sort((a, b) => b.sort.localeCompare(a.sort));

  return (
    <div className="stack">
      <div className="card">
        <h2>
          Uge {data.isoWeek} · {data.isoYear}
        </h2>
        <p className="muted">Mandag–søndag</p>
        <div className="week-strip" style={{ marginTop: 12 }}>
          {WEEKDAY_LABELS.map((label, index) => {
            const date = addDays(monday, index);
            const sessions = data.weekSessions.filter((session) => session.localDate === date);
            const apple = data.weekAppleWorkouts.some((workout) => workout.localDate === date);
            const done = sessions.some((session) => session.status === "completed") || apple;
            const progress = sessions.some((session) => session.status === "in_progress");
            return (
              <div key={label} className={`week-day ${date === data.today ? "today" : ""}`}>
                <div>{label}</div>
                <div className="muted">{date.slice(8)}</div>
                <div className={`dot ${done ? "done" : progress ? "progress" : ""}`} />
              </div>
            );
          })}
        </div>
      </div>

      <div className="card">
        <strong>
          Ugens mål: {Math.min(doneCount, goal)}/{goal}
        </strong>
        <p className="muted" style={{ marginTop: 6 }}>
          Ugens aktivitet: {appCount + appleCount} træning{appCount + appleCount === 1 ? "" : "er"}
          {` (${appCount} i appen · ${appleCount} fra Apple Workout)`}
        </p>
        <p className="muted" style={{ marginTop: 6 }}>
          {goalReached
            ? doneCount >= 4
              ? "Alle 4 dage er gennemført. Stærk uge."
              : "Ugens mål er nået. Dag 2 er valgfri, så 3 dage tæller som en fuld uge."
            : `Dag 2 er valgfri ved 3 dage. ${Math.max(goal - doneCount, 0)} træning${goal - doneCount === 1 ? "" : "er"} tilbage til målet.`}
        </p>
      </div>

      {data.weekAppleWorkouts.length > 0 ? (
        <div className="stack">
          <h2 className="section-title">Apple Workout i denne uge</h2>
          {data.weekAppleWorkouts.map((workout) => (
            <AppleWorkoutCard key={workout.id} workout={workout} />
          ))}
        </div>
      ) : null}

      {PROGRAM.map((day) => {
        const done = completedDays.has(day.id);
        const progress = inProgressDay === day.id;
        const status = done ? "Udført" : progress ? "I gang" : "Tilbage";
        const statusClass = done ? "status-done" : progress ? "status-progress" : "status-todo";
        return (
          <div key={day.id} className="card">
            <div className="check-row">
              <div>
                <div className="day-kicker">{day.title}</div>
                <strong>{day.focus}</strong>
                {day.optionalLabel ? <div className="tag">{day.optionalLabel}</div> : null}
                <div className={statusClass}>{status}</div>
              </div>
              <button className="secondary" onClick={() => onStart(day.id)}>
                {progress ? "Fortsæt" : "Start"}
              </button>
            </div>
          </div>
        );
      })}

      <h2 className="section-title">Historik</h2>
      {historyItems.length === 0 ? <p className="muted">Ingen afsluttede træninger endnu.</p> : null}
      {historyItems.map((item) => {
        if (item.kind === "apple") {
          return <AppleWorkoutCard key={item.id} workout={item.workout} />;
        }
        const session = item.session;
        const day = getDay(session.dayId);
        const open = openId === session.id;
        return (
          <div key={session.id} className="card history-item">
            <button className="expand" onClick={() => setOpenId(open ? null : session.id)}>
              <span>
                <strong>
                  {day?.title} · {day?.focus}
                </strong>
                <div className="muted">{formatDanishDate(session.localDate)}</div>
              </span>
              <span>{open ? "Skjul" : "Vis"}</span>
            </button>
            {open && day ? <HistoryDetails day={day} session={session} /> : null}
          </div>
        );
      })}
    </div>
  );
}

function AppleWorkoutCard({ workout }: { workout: AppleWorkout }) {
  const summary = appleWorkoutSummary(workout);
  return (
    <div className="card">
      <span className="badge badge-apple">Apple Workout</span>
      <strong style={{ display: "block", marginTop: 8 }}>{workout.workoutType}</strong>
      <p className="muted">{formatDanishDate(workout.localDate)}</p>
      {summary ? <p className="muted">{summary}</p> : null}
      {workout.notes ? <p className="note">{workout.notes}</p> : null}
    </div>
  );
}

function HistoryDetails({ day, session }: { day: DayPlan; session: SessionRecord }) {
  return (
    <div style={{ marginTop: 12 }} className="stack">
      <p className="muted">
        Opvarmning: {session.progress.warmupDone ? "krydset af" : "ikke krydset af"}
        {session.progress.warmup ? ` · ${cardioSummary(session.progress.warmup)}` : ""}
        {session.progress.warmup?.source === "apple_watch" ? " · Apple Watch" : ""}
      </p>
      {day.exercises.map((exercise) => (
        <div key={exercise.id}>
          <strong>{exercise.name}</strong>
          <p className="muted">{formatPrev(exercise, session.progress.exercises[exercise.id]?.sets ?? [])}</p>
        </div>
      ))}
      {day.intervals ? (
        <p className="muted">
          Intervaller: {session.progress.intervalsDone ? "krydset af" : "ikke krydset af"}
          {session.progress.intervals ? ` · ${cardioSummary(session.progress.intervals)}` : ""}
          {session.progress.intervals?.source === "apple_watch" ? " · Apple Watch" : ""}
        </p>
      ) : null}
      {day.cardio ? (
        <p className="muted">
          Afslutning: {session.progress.cardioDone ? "krydset af" : "ikke krydset af"}
          {session.progress.cardio ? ` · ${cardioSummary(session.progress.cardio)}` : ""}
          {session.progress.cardio?.source === "apple_watch" ? " · Apple Watch" : ""}
        </p>
      ) : null}
      {day.stretch ? (
        <p className="muted">Udstrækning: {session.progress.stretchDone ? "krydset af" : "ikke krydset af"}</p>
      ) : null}
    </div>
  );
}

function ProgressView({ data, onReload }: { data: BootstrapPayload; onReload: () => Promise<void> }) {
  const logs = data.bodyLogs;
  const latest = logs[logs.length - 1];
  const first = logs[0];
  const latestMuscle = [...logs].reverse().find((log) => log.muscleMassKg != null);
  const change = latest && first ? Math.round((latest.weightKg - first.weightKg) * 10) / 10 : 0;
  const currentBmi = latest ? bmi(latest.weightKg, data.profile.heightCm) : null;
  const weighted = PROGRAM.flatMap((day) => day.exercises).filter((exercise) => exercise.kind === "weighted");
  const [exerciseId, setExerciseId] = useState(weighted[0]?.id ?? "");
  const [editing, setEditing] = useState<BodyLog | null>(null);
  const strength = data.strengthByExercise[exerciseId] ?? [];

  return (
    <div className="stack">
      <div className="kpi-grid">
        <div className="card kpi">
          <span className="muted">Nuværende vægt</span>
          <strong>{latest ? `${latest.weightKg.toFixed(1)} kg` : "–"}</strong>
        </div>
        <div className="card kpi">
          <span className="muted">Samlet ændring</span>
          <strong>
            {change > 0 ? "+" : ""}
            {change.toFixed(1)} kg
          </strong>
        </div>
        <div className="card kpi">
          <span className="muted">Muskelmasse</span>
          <strong>{latestMuscle?.muscleMassKg != null ? `${latestMuscle.muscleMassKg.toFixed(1)} kg` : "–"}</strong>
        </div>
        <div className="card kpi">
          <span className="muted">BMI ({data.profile.heightCm} cm)</span>
          <strong>{currentBmi ?? "–"}</strong>
        </div>
      </div>

      <BodyForm
        today={data.today}
        editing={editing}
        onCancel={() => setEditing(null)}
        onSaved={async () => {
          setEditing(null);
          await onReload();
        }}
      />

      <ChartCard title="Vægt over tid" data={logs.map((log) => ({ date: log.loggedOn, value: log.weightKg }))} unit="kg" />
      <ChartCard
        title="Muskelmasse over tid"
        data={logs.filter((log) => log.muscleMassKg != null).map((log) => ({ date: log.loggedOn, value: log.muscleMassKg as number }))}
        unit="kg"
      />

      <div className="card">
        <h3>Styrkeudvikling</h3>
        <select className="field" value={exerciseId} onChange={(event) => setExerciseId(event.target.value)} style={{ margin: "10px 0" }}>
          {weighted.map((exercise) => (
            <option key={exercise.id} value={exercise.id}>
              {exercise.name}
            </option>
          ))}
        </select>
        {strength.length === 0 ? (
          <p className="muted">Log vægt på øvelsen under træning for at se kurven.</p>
        ) : (
          <div className="chart-box">
            <ResponsiveContainer>
              <LineChart data={strength}>
                <CartesianGrid stroke="#2b3644" />
                <XAxis dataKey="date" stroke="#9aabbc" tick={{ fontSize: 11 }} />
                <YAxis stroke="#9aabbc" tick={{ fontSize: 11 }} domain={["dataMin - 2", "dataMax + 2"]} />
                <Tooltip />
                <Line type="monotone" dataKey="maxKg" name="Max kg" stroke="#c8ff3d" strokeWidth={3} dot />
                <Line type="monotone" dataKey="estimated1Rm" name="Est. 1RM" stroke="#6ec8ff" strokeWidth={2} dot />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <h2 className="section-title">Målinger</h2>
      {[...logs].reverse().map((log) => (
        <div key={log.id} className="card">
          <strong>
            {formatDanishDate(log.loggedOn)} · {log.weightKg.toFixed(1)} kg
          </strong>
          <p className="muted">
            {log.muscleMassKg != null ? `Muskelmasse ${log.muscleMassKg.toFixed(1)} kg` : "Muskelmasse ikke logget"}
            {log.bodyFatPct != null ? ` · Fedt ${log.bodyFatPct.toFixed(1)}%` : ""}
          </p>
          {log.note ? <p className="note">{log.note}</p> : null}
          <div className="timer-row" style={{ marginTop: 8 }}>
            <button className="secondary" onClick={() => setEditing(log)}>
              Rediger
            </button>
            <button
              className="danger"
              onClick={async () => {
                if (!window.confirm("Slet denne måling?")) return;
                await api(`/api/body/${log.id}`, { method: "DELETE" });
                await onReload();
              }}
            >
              Slet
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

function ChartCard({
  title,
  data,
  unit,
}: {
  title: string;
  data: { date: string; value: number }[];
  unit: string;
}) {
  return (
    <div className="card">
      <h3>{title}</h3>
      {data.length === 0 ? (
        <p className="muted">Ingen målinger endnu.</p>
      ) : (
        <div className="chart-box">
          <ResponsiveContainer>
            <LineChart data={data}>
              <CartesianGrid stroke="#2b3644" />
              <XAxis dataKey="date" stroke="#9aabbc" tick={{ fontSize: 11 }} />
              <YAxis stroke="#9aabbc" tick={{ fontSize: 11 }} unit={` ${unit}`} domain={["dataMin - 2", "dataMax + 2"]} />
              <Tooltip />
              <Line type="monotone" dataKey="value" stroke="#c8ff3d" strokeWidth={3} dot />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

function BodyForm({
  today,
  editing,
  onCancel,
  onSaved,
}: {
  today: string;
  editing: BodyLog | null;
  onCancel: () => void;
  onSaved: () => Promise<void>;
}) {
  const [loggedOn, setLoggedOn] = useState(editing?.loggedOn ?? today);
  const [weightKg, setWeightKg] = useState(editing ? formatDecimalInput(editing.weightKg) : "");
  const [muscleMassKg, setMuscleMassKg] = useState(editing?.muscleMassKg != null ? formatDecimalInput(editing.muscleMassKg) : "");
  const [bodyFatPct, setBodyFatPct] = useState(editing?.bodyFatPct != null ? formatDecimalInput(editing.bodyFatPct) : "");
  const [note, setNote] = useState(editing?.note ?? "");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoggedOn(editing?.loggedOn ?? today);
    setWeightKg(editing ? formatDecimalInput(editing.weightKg) : "");
    setMuscleMassKg(editing?.muscleMassKg != null ? formatDecimalInput(editing.muscleMassKg) : "");
    setBodyFatPct(editing?.bodyFatPct != null ? formatDecimalInput(editing.bodyFatPct) : "");
    setNote(editing?.note ?? "");
  }, [editing, today]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    try {
      const parsedWeight = parseDecimal(weightKg);
      const parsedMuscle = muscleMassKg.trim() === "" ? null : parseDecimal(muscleMassKg);
      const parsedFat = bodyFatPct.trim() === "" ? null : parseDecimal(bodyFatPct);
      if (parsedWeight == null || (muscleMassKg.trim() !== "" && parsedMuscle == null) || (bodyFatPct.trim() !== "" && parsedFat == null)) {
        setError("Tjek tallene og prøv igen. Brug fx 126,8.");
        return;
      }
      const payload = {
        loggedOn,
        weightKg: parsedWeight,
        muscleMassKg: parsedMuscle,
        bodyFatPct: parsedFat,
        note,
      };
      if (editing) {
        await api(`/api/body/${editing.id}`, { method: "PATCH", body: JSON.stringify(payload) });
      } else {
        await api("/api/body", { method: "POST", body: JSON.stringify(payload) });
      }
      setWeightKg("");
      setMuscleMassKg("");
      setBodyFatPct("");
      setNote("");
      await onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Kunne ikke gemme");
    }
  }

  return (
    <form className="card form-grid" onSubmit={submit}>
      <h3>{editing ? "Rediger måling" : "Log vægt & muskelmasse"}</h3>
      <input className="field" type="date" value={loggedOn} onChange={(event) => setLoggedOn(event.target.value)} required />
      <input className="field" type="text" inputMode="decimal" autoComplete="off" placeholder="Vægt (kg)" value={weightKg} onChange={(event) => isDecimalDraft(event.target.value) && setWeightKg(event.target.value)} required />
      <input className="field" type="text" inputMode="decimal" autoComplete="off" placeholder="Muskelmasse (kg), valgfri" value={muscleMassKg} onChange={(event) => isDecimalDraft(event.target.value) && setMuscleMassKg(event.target.value)} />
      <input className="field" type="text" inputMode="decimal" autoComplete="off" placeholder="Fedtprocent, valgfri" value={bodyFatPct} onChange={(event) => isDecimalDraft(event.target.value) && setBodyFatPct(event.target.value)} />
      <input className="field" placeholder="Note, fx Wegovy-dosis eller energi" value={note} onChange={(event) => setNote(event.target.value)} />
      {error ? <p className="error">{error}</p> : null}
      <button className="primary" type="submit">
        {editing ? "Gem ændringer" : "Gem måling"}
      </button>
      {editing ? (
        <button className="secondary" type="button" onClick={onCancel}>
          Annuller
        </button>
      ) : null}
    </form>
  );
}

function ProgramView({
  data,
  onReload,
  onStart,
}: {
  data: BootstrapPayload;
  onReload: () => Promise<void>;
  onStart: (dayId: number) => void;
}) {
  const [goal, setGoal] = useState(data.profile.weeklyGoal);
  return (
    <div className="stack">
      <AppleWorkoutSyncCard />
      <div className="card form-grid">
        <h2>Dit program</h2>
        <p className="muted">Hver dag tager ca. 60 minutter. Højde bruges til BMI.</p>
        <label>
          Ugentligt mål
          <select
            className="field"
            value={goal}
            onChange={async (event) => {
              const weeklyGoal = Number(event.target.value);
              setGoal(weeklyGoal);
              await api("/api/profile", { method: "PATCH", body: JSON.stringify({ weeklyGoal }) });
              await onReload();
            }}
          >
            <option value={3}>3 træninger (Dag 2 valgfri)</option>
            <option value={4}>4 træninger</option>
          </select>
        </label>
      </div>
      {PROGRAM.map((day) => (
        <article key={day.id} className="card stack">
          <div className="day-kicker">{day.title}</div>
          <h3>{day.focus}</h3>
          {day.optionalLabel ? <span className="tag">{day.optionalLabel}</span> : null}
          <p>
            <strong>{day.warmup.title}:</strong> {day.warmup.detail}
          </p>
          {day.exercises.map((exercise) => (
            <div key={exercise.id} className="program-exercise">
              <p>
                <strong>{exercise.name}</strong> — {exercise.sets} sæt ×{" "}
                {exercise.kind === "timed"
                  ? `${exercise.secondsMin}–${exercise.secondsMax} sek`
                  : `${exercise.repsMin}${exercise.repsMax !== exercise.repsMin ? `–${exercise.repsMax}` : ""} reps`}
                {exercise.perSide ? " pr. side" : ""}
                {exercise.note ? <span className="note"> · {exercise.note}</span> : null}
              </p>
              <ExerciseDemo exerciseId={exercise.id} compact />
            </div>
          ))}
          {day.intervals ? (
            <p>
              <strong>{day.intervals.title}:</strong> {day.intervals.detail}
            </p>
          ) : null}
          {day.cardio ? (
            <p>
              <strong>{day.cardio.title}:</strong> {day.cardio.detail}
            </p>
          ) : null}
          {day.stretch ? (
            <p>
              <strong>{day.stretch.title}:</strong> {day.stretch.detail}
            </p>
          ) : null}
          <button className="primary" onClick={() => onStart(day.id)}>
            Start {day.title}
          </button>
        </article>
      ))}
    </div>
  );
}

function AppleWorkoutSyncCard() {
  return (
    <div className="card stack">
      <h2>Apple Workout-synk</h2>
      <p className="muted">
        Når en træning slutter på Apple Watch, kan en iPhone-genvej sende den hertil. Tokenet ligger i
        appens Secrets og vises ikke her.
      </p>
      <p>
        <strong>Webhook-URL</strong>
      </p>
      <p className="sync-url">{APPLE_WORKOUT_WEBHOOK_URL}</p>
      <p className="muted">
        Metode: POST. Header: <code>Authorization: Bearer &lt;token&gt;</code> eller{" "}
        <code>X-Webhook-Token: &lt;token&gt;</code>.
      </p>
      <p className="muted">
        JSON-felter: workoutType, durationMinutes, calories, startedAt, endedAt, avgHeartRate,
        distanceKm, weightKg, muscleMassKg, notes. Tal må gerne komme som tekst, fx “55 min” eller
        “126,5”. Kondition fra Apple Watch på samme dag som en styrketræning kobles til opvarmning
        eller afslutning i stedet for at tælle dobbelt.
      </p>
    </div>
  );
}
