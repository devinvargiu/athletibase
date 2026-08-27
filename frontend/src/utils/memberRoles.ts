import { Member } from "../api";

// Mirrors STAFF_ROLES in backend/routers/members.py — keep in sync
export const STAFF_ROLES = new Set(["coach", "manager", "companion", "board_member", "supporter"]);

export type MemberVariant = "athletes" | "staff";

export function getMemberVariant(member: Pick<Member, "association_role">): MemberVariant {
  return member.association_role && STAFF_ROLES.has(member.association_role) ? "staff" : "athletes";
}
