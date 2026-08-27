import { describe, it, expect } from "vitest";
import { getMemberVariant, STAFF_ROLES } from "./memberRoles";

describe("memberRoles utility", () => {
  it("determines whether a member belongs to athletes or staff variant", () => {
    expect(getMemberVariant({ association_role: "athlete" })).toBe("athletes");
    expect(getMemberVariant({ association_role: null })).toBe("athletes");
    expect(getMemberVariant({ association_role: "coach" })).toBe("staff");
    expect(getMemberVariant({ association_role: "manager" })).toBe("staff");
    expect(getMemberVariant({ association_role: "board_member" })).toBe("staff");
  });
});
