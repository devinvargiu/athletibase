import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { UserPreference, UserPreferenceUpdate } from "../../api";

export type SaveStatus = "idle" | "saving" | "saved" | "error";

interface PreferencesState {
  prefs: UserPreference | null;
  loading: boolean;
  error: string | null;
  saveStatus: SaveStatus;
  saveError: string | null;
}

const initialState: PreferencesState = {
  prefs: null,
  loading: false,
  error: null,
  saveStatus: "idle",
  saveError: null,
};

const preferencesSlice = createSlice({
  name: "preferences",
  initialState,
  reducers: {
    fetchPreferencesRequest(state) {
      state.loading = true;
      state.error = null;
    },
    fetchPreferencesSuccess(state, action: PayloadAction<UserPreference>) {
      state.prefs = action.payload;
      state.loading = false;
    },
    fetchPreferencesFailure(state, action: PayloadAction<string>) {
      state.loading = false;
      state.error = action.payload;
    },
    updatePreferencesRequest(state, _action: PayloadAction<UserPreferenceUpdate>) {
      state.saveStatus = "saving";
      state.saveError = null;
    },
    updatePreferencesSuccess(state, action: PayloadAction<UserPreference>) {
      state.prefs = action.payload;
      state.saveStatus = "saved";
    },
    updatePreferencesFailure(state, action: PayloadAction<string>) {
      state.saveStatus = "error";
      state.saveError = action.payload;
    },
    resetSaveStatus(state) {
      state.saveStatus = "idle";
      state.saveError = null;
    },
  },
});

export const {
  fetchPreferencesRequest, fetchPreferencesSuccess, fetchPreferencesFailure,
  updatePreferencesRequest, updatePreferencesSuccess, updatePreferencesFailure,
  resetSaveStatus,
} = preferencesSlice.actions;

export default preferencesSlice.reducer;
