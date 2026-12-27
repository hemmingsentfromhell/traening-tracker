const DRAFT_RE = /^-?\d*[.,]?\d*$/;

export function isDecimalDraft(value: string): boolean {
  return value === "" || DRAFT_RE.test(value.trim());
}

export function normalizeDecimalString(value: string): string {
  const trimmed = value.trim().replace(/\s+/g, "");
  if (trimmed.includes(",") && trimmed.includes(".")) {
    return trimmed.replace(/,/g, "");
  }
  return trimmed.replace(",", ".");
}

export function parseDecimal(value: unknown): number | null {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value !== "string") return null;
  const normalized = normalizeDecimalString(value);
  if (!normalized || normalized === "-" || normalized === "." || normalized === "-.") return null;
  const withLeadingZero = normalized.replace(/^(-?)\./, "$10.").replace(/\.$/, "");
  if (!/^-?\d+(?:\.\d+)?$/.test(withLeadingZero)) return null;
  const n = Number(withLeadingZero);
  return Number.isFinite(n) ? n : null;
}

export function formatDecimalInput(value: number | null | undefined): string {
  if (value == null || !Number.isFinite(value)) return "";
  return String(value).replace(".", ",");
}
