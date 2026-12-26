const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function parseDayId(value: unknown): number | null {
  const n = typeof value === "number" ? value : Number(value);
  if (n === 1 || n === 2 || n === 3 || n === 4) return n;
  return null;
}

export function parseDate(value: unknown): string | null {
  if (typeof value !== "string" || !DATE_RE.test(value)) return null;
  const [year, month, day] = value.split("-").map(Number);
  const utc = new Date(Date.UTC(year, month - 1, day));
  if (utc.getUTCFullYear() !== year || utc.getUTCMonth() !== month - 1 || utc.getUTCDate() !== day) {
    return null;
  }
  return value;
}

export function parseWeight(value: unknown): number | null {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n) || n < 30 || n > 400) return null;
  return Math.round(n * 10) / 10;
}

export function parseOptionalNumber(
  value: unknown,
  min: number,
  max: number,
): number | null | undefined {
  if (value == null || value === "") return null;
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n) || n < min || n > max) return undefined;
  return Math.round(n * 10) / 10;
}

export function parseNote(value: unknown): string | null | undefined {
  if (value == null || value === "") return null;
  if (typeof value !== "string") return undefined;
  const note = value.trim();
  if (note.length > 200) return undefined;
  return note;
}

export function parseHeight(value: unknown): number | null {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n) || n < 120 || n > 230) return null;
  return Math.round(n * 10) / 10;
}

export function parseWeeklyGoal(value: unknown): number | null {
  const n = typeof value === "number" ? value : Number(value);
  if (n === 3 || n === 4) return n;
  return null;
}

export function parseId(value: string): string | null {
  if (!/^[0-9a-f-]{36}$/i.test(value)) return null;
  return value;
}
