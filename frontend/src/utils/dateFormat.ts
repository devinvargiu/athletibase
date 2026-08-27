export type DateFormat = "DD/MM/YYYY" | "MM/DD/YYYY" | "YYYY-MM-DD";
export type TimeFormat = "24h" | "12h";

export function formatDate(iso: string | null, dateFormat: DateFormat = "DD/MM/YYYY"): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "—";

  if (dateFormat === "YYYY-MM-DD") {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  const locale = dateFormat === "MM/DD/YYYY" ? "en-US" : "it-IT";
  return d.toLocaleDateString(locale, { day: "2-digit", month: "long", year: "numeric" });
}

export function formatDateTime(iso: string, dateFormat: DateFormat = "DD/MM/YYYY", timeFormat: TimeFormat = "24h"): string {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "—";

  const dateStr = formatDate(iso, dateFormat);
  const timeStr = d.toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: timeFormat === "12h",
  });
  return `${dateStr}, ${timeStr}`;
}
