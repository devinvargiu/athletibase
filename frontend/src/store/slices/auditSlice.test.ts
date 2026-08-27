import { describe, it, expect } from "vitest";
import auditReducer, {
  fetchAuditRequest,
  fetchAuditSuccess,
  fetchAuditFailure,
} from "./auditSlice";
import { AuditLog } from "../../api";

const mockLog: AuditLog = {
  id: 1,
  timestamp: "2026-05-01T12:00:00Z",
  user_email: "admin@admin.it",
  action: "CREATE",
  resource_type: "member",
  resource_id: 1,
  resource_label: "Mario Rossi",
};

describe("auditSlice", () => {
  it("handles audit logs lifecycle", () => {
    let state = auditReducer(undefined, fetchAuditRequest());
    expect(state.loading).toBe(true);

    state = auditReducer(state, fetchAuditSuccess([mockLog]));
    expect(state.loading).toBe(false);
    expect(state.items).toHaveLength(1);

    state = auditReducer(state, fetchAuditFailure("Error"));
    expect(state.error).toBe("Error");
  });
});
