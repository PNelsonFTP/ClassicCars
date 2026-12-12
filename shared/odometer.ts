/** An indicated reading only. Never infer a unit, rollover or actual distance. */
export function parseOdometer(
  raw: unknown,
): { value: number; units?: "mi" | "km" } | null {
  if (typeof raw !== "string" && typeof raw !== "number") return null;
  const match = String(raw)
    .trim()
    .match(
      /^(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d+))?\s*(mi(?:les?)?|km|kilomet(?:er|re)s?)?\.?$/i,
    );
  if (!match) return null;
  const value = Number(match[1].replaceAll(",", "") + "." + (match[2] || "0"));
  // Catalogs commonly use zero as a placeholder. Preserve the source string,
  // but don't include it in range filters or advertise it as zero miles.
  if (!(value > 0) || value > Number.MAX_SAFE_INTEGER) return null;
  if (!match[3]) return { value };
  return { value, units: /^k/i.test(match[3]) ? "km" : "mi" };
}
