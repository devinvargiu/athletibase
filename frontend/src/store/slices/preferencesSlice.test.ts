import { describe, it, expect } from "vitest";
import preferencesReducer, {
  fetchPreferencesRequest,
  fetchPreferencesSuccess,
  fetchPreferencesFailure,
  updatePreferencesSuccess,
  resetSaveStatus,
} from "./preferencesSlice";
import { UserPreferences } from "../../api/users";

const mockPrefs: UserPreferences = {
  language: "it",
  date_format: "DD/MM/YYYY",
  time_format: "24h",
};

describe("preferencesSlice", () => {
  it("handles user preferences lifecycle", () => {
    let state = preferencesReducer(undefined, fetchPreferencesRequest());
    expect(state.loading).toBe(true);

    state = preferencesReducer(state, fetchPreferencesSuccess(mockPrefs));
    expect(state.loading).toBe(false);
    expect(state.prefs?.language).toBe("it");

    state = preferencesReducer(state, updatePreferencesSuccess({ ...mockPrefs, language: "en" }));
    expect(state.prefs?.language).toBe("en");
    expect(state.saveStatus).toBe("saved");

    state = preferencesReducer(state, resetSaveStatus());
    expect(state.saveStatus).toBe("idle");

    state = preferencesReducer(state, fetchPreferencesFailure("Error"));
    expect(state.error).toBe("Error");
  });
});
