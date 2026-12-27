export const CARDIO_MACHINES = [
  { id: "loebaandsgang", label: "Løbebåndsgang" },
  { id: "stairmaster", label: "StairMaster" },
  { id: "crosstrainer", label: "Crosstrainer" },
  { id: "cykel", label: "Cykel" },
  { id: "romaskine", label: "Romaskine" },
] as const;

export type CardioMachineId = (typeof CARDIO_MACHINES)[number]["id"];

export type CardioLog = {
  machine: CardioMachineId | null;
  minutes: number | null;
  done: boolean;
  source: "manual" | "apple_watch" | null;
  calories: number | null;
};

export function emptyCardio(minutes: number | null = null): CardioLog {
  return {
    machine: null,
    minutes,
    done: false,
    source: null,
    calories: null,
  };
}

export function cardioMachineLabel(id: CardioMachineId | null | undefined): string | null {
  return CARDIO_MACHINES.find((machine) => machine.id === id)?.label ?? null;
}

export function isCardioMachine(value: unknown): value is CardioMachineId {
  return CARDIO_MACHINES.some((machine) => machine.id === value);
}

export function mapAppleCardioMachine(workoutType: string): CardioMachineId | null {
  const type = workoutType.toLowerCase();
  if (/(styrke|strength|traditional strength|functional strength|weight)/.test(type)) return null;
  if (/(stair|stepper|stairmaster|trappe)/.test(type)) return "stairmaster";
  if (/(ellipt|crosstrain)/.test(type)) return "crosstrainer";
  if (/(row|romaskin|roning)/.test(type)) return "romaskine";
  if (/(cycl|bike|cykel)/.test(type)) return "cykel";
  if (/(walk|gåtur|gang|løbebånd|indoor walk)/.test(type)) return "loebaandsgang";
  return null;
}

export function cardioSummary(log: CardioLog | undefined, fallbackMinutes?: number | null): string {
  if (!log) return fallbackMinutes != null ? `${fallbackMinutes} min` : "Kondition";
  const parts = [
    cardioMachineLabel(log.machine),
    log.minutes != null ? `${String(log.minutes).replace(".", ",")} min` : null,
    log.calories != null ? `${log.calories} kcal` : null,
  ].filter(Boolean);
  return parts.join(" · ") || "Kondition";
}
