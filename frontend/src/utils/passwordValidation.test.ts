import { describe, it, expect } from "vitest";
import { isPasswordValid, failingRules } from "./passwordValidation";

describe("passwordValidation utility", () => {
  it("validates passwords matching all security requirements", () => {
    expect(isPasswordValid("StrongPass123!")).toBe(true);
    expect(isPasswordValid("short")).toBe(false);
    expect(isPasswordValid("NoNumberPass!")).toBe(false);
    expect(isPasswordValid("nonumberspecial123")).toBe(false);
    expect(isPasswordValid("NoSpecial123")).toBe(false);

    expect(failingRules("short").length).toBeGreaterThan(0);
  });
});
