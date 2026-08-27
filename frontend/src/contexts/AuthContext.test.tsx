import { describe, it, expect } from "vitest";
import { decodeToken, hasPermission, isTokenValid, AuthUser } from "./AuthContext";

describe("AuthContext Helper Functions", () => {
  it("evaluates user permissions correctly", () => {
    // Superadmin has all permissions
    const superadmin: AuthUser = { email: "admin@admin.it", role: "superadmin", permissions: [] };
    expect(hasPermission(superadmin, "members", "read")).toBe(true);
    expect(hasPermission(superadmin, "users", "delete")).toBe(true);

    // Regular user
    const coach: AuthUser = { email: "coach@test.it", role: "coach", permissions: ["members:read", "groups:read"] };
    expect(hasPermission(coach, "members", "read")).toBe(true);
    expect(hasPermission(coach, "members", "delete")).toBe(false);

    // Null user
    expect(hasPermission(null, "members", "read")).toBe(false);
  });

  it("decodes valid JWT tokens and checks expiration", () => {
    // Generate sample valid unexpired token payload
    const futureExp = Math.floor(Date.now() / 1000) + 3600;
    const payload = { sub: "test@athletibase.it", role: "admin", permissions: ["members:read"], exp: futureExp };
    const validToken = `header.${btoa(JSON.stringify(payload))}.signature`;

    const user = decodeToken(validToken);
    expect(user).not.toBeNull();
    expect(user?.email).toBe("test@athletibase.it");
    expect(user?.role).toBe("admin");

    // Expired token
    const pastExp = Math.floor(Date.now() / 1000) - 3600;
    const expiredPayload = { sub: "test@athletibase.it", role: "admin", permissions: [], exp: pastExp };
    const expiredToken = `header.${btoa(JSON.stringify(expiredPayload))}.signature`;

    expect(decodeToken(expiredToken)).toBeNull();

    // Invalid malformed token
    expect(decodeToken("invalid-token")).toBeNull();
  });
});
