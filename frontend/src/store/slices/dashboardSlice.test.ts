import { describe, it, expect } from "vitest";
import dashboardReducer, {
  fetchSummaryRequest,
  fetchSummarySuccess,
  fetchSummaryFailure,
} from "./dashboardSlice";
import { MemberSummary } from "../../api";

const mockSummary: MemberSummary = {
  total_athletes: 50,
  total_staff: 10,
  total_groups: 4,
  medical_expired: 2,
  medical_expiring_soon: 5,
  medical_valid: 43,
  medical_not_set: 0,
  compliance_rate: 86,
  payments_current_year_total: 15000,
  payments_current_year_count: 50,
  payments_current_month_total: 1200,
};

describe("dashboardSlice", () => {
  it("handles fetchSummary actions lifecycle", () => {
    let state = dashboardReducer(undefined, fetchSummaryRequest());
    expect(state.loading).toBe(true);

    state = dashboardReducer(state, fetchSummarySuccess(mockSummary));
    expect(state.loading).toBe(false);
    expect(state.summary?.total_athletes).toBe(50);

    state = dashboardReducer(state, fetchSummaryFailure("Error loading summary"));
    expect(state.loading).toBe(false);
    expect(state.error).toBe("Error loading summary");
  });
});
