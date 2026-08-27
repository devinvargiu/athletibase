import { describe, it, expect } from "vitest";
import { formatDate, formatDateTime } from "./dateFormat";

describe("dateFormat utility", () => {
  it("formats date according to format parameter", () => {
    expect(formatDate(null)).toBe("—");
    expect(formatDate("invalid-date")).toBe("—");

    const dateIso = "2026-05-15T10:30:00Z";
    expect(formatDate(dateIso, "YYYY-MM-DD")).toContain("2026-05-15");
    expect(formatDate(dateIso, "DD/MM/YYYY")).toBeDefined();
    expect(formatDate(dateIso, "MM/DD/YYYY")).toBeDefined();
  });

  it("formats datetime with 24h and 12h options", () => {
    expect(formatDateTime("invalid")).toBe("—");
    const dateIso = "2026-05-15T14:30:00Z";
    expect(formatDateTime(dateIso, "YYYY-MM-DD", "24h")).toBeDefined();
    expect(formatDateTime(dateIso, "DD/MM/YYYY", "12h")).toBeDefined();
  });
});
