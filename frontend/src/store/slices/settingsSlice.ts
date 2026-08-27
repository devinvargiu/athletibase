import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { SystemConfig, SystemConfigUpdate } from "../../api";

export type SaveStatus = "idle" | "saving" | "saved" | "error";
export type BackupStatus = "idle" | "triggering" | "triggered" | "error";

interface SettingsState {
  config: SystemConfig | null;
  loading: boolean;
  error: string | null;
  saveStatus: SaveStatus;
  saveError: string | null;
  backupStatus: BackupStatus;
}

const initialState: SettingsState = {
  config: null,
  loading: false,
  error: null,
  saveStatus: "idle",
  saveError: null,
  backupStatus: "idle",
};

const settingsSlice = createSlice({
  name: "settings",
  initialState,
  reducers: {
    fetchSettingsRequest(state) {
      state.loading = true;
      state.error = null;
    },
    fetchSettingsSuccess(state, action: PayloadAction<SystemConfig>) {
      state.config = action.payload;
      state.loading = false;
    },
    fetchSettingsFailure(state, action: PayloadAction<string>) {
      state.loading = false;
      state.error = action.payload;
    },
    updateSettingsRequest(state, _action: PayloadAction<SystemConfigUpdate>) {
      state.saveStatus = "saving";
      state.saveError = null;
    },
    updateSettingsSuccess(state, action: PayloadAction<SystemConfig>) {
      state.config = action.payload;
      state.saveStatus = "saved";
    },
    updateSettingsFailure(state, action: PayloadAction<string>) {
      state.saveStatus = "error";
      state.saveError = action.payload;
    },
    triggerBackupRequest(state) {
      state.backupStatus = "triggering";
    },
    triggerBackupSuccess(state) {
      state.backupStatus = "triggered";
    },
    triggerBackupFailure(state, action: PayloadAction<string>) {
      state.backupStatus = "error";
      state.saveError = action.payload;
    },
    resetSaveStatus(state) {
      state.saveStatus = "idle";
      state.saveError = null;
    },
    resetBackupStatus(state) {
      state.backupStatus = "idle";
    },
  },
});

export const {
  fetchSettingsRequest, fetchSettingsSuccess, fetchSettingsFailure,
  updateSettingsRequest, updateSettingsSuccess, updateSettingsFailure,
  triggerBackupRequest, triggerBackupSuccess, triggerBackupFailure,
  resetSaveStatus, resetBackupStatus,
} = settingsSlice.actions;

export default settingsSlice.reducer;
