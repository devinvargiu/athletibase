import { describe, it, expect } from "vitest";
import settingsReducer, {
  fetchSettingsRequest,
  fetchSettingsSuccess,
  fetchSettingsFailure,
  updateSettingsSuccess,
} from "./settingsSlice";
import { SystemConfig } from "../../api";

const mockConfig: SystemConfig = {
  backup_enabled: "true",
  backup_hour: "2",
  backup_retain_days: "30",
  audit_retain_days: "90",
  session_duration: "8h",
};

describe("settingsSlice", () => {
  it("handles system settings lifecycle", () => {
    let state = settingsReducer(undefined, fetchSettingsRequest());
    expect(state.loading).toBe(true);

    state = settingsReducer(state, fetchSettingsSuccess(mockConfig));
    expect(state.loading).toBe(false);
    expect(state.config?.backup_hour).toBe("2");

    state = settingsReducer(state, updateSettingsSuccess({ ...mockConfig, backup_hour: "4" }));
    expect(state.config?.backup_hour).toBe("4");

    state = settingsReducer(state, fetchSettingsFailure("Error"));
    expect(state.error).toBe("Error");
  });
});
