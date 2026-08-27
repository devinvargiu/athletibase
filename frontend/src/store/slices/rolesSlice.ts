import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Role } from "../../api";

export type SaveStatus = "idle" | "saving" | "saved" | "error";

interface RolesState {
  items: Role[];
  loading: boolean;
  error: string | null;
  saveStatus: SaveStatus;
  saveError: string | null;
}

const initialState: RolesState = {
  items: [],
  loading: false,
  error: null,
  saveStatus: "idle",
  saveError: null,
};

const rolesSlice = createSlice({
  name: "roles",
  initialState,
  reducers: {
    fetchRolesRequest(state) {
      state.loading = true;
      state.error = null;
    },
    fetchRolesSuccess(state, action: PayloadAction<Role[]>) {
      state.items = action.payload;
      state.loading = false;
    },
    fetchRolesFailure(state, action: PayloadAction<string>) {
      state.loading = false;
      state.error = action.payload;
    },
    createRoleRequest(
      state,
      _action: PayloadAction<{ name: string; permissions: string[]; can_impersonate_role_ids?: number[] }>
    ) {
      state.saveStatus = "saving";
      state.saveError = null;
    },
    updateRoleRequest(
      state,
      _action: PayloadAction<{
        id: number;
        payload: { name?: string; permissions?: string[]; can_impersonate_role_ids?: number[] };
      }>
    ) {
      state.saveStatus = "saving";
      state.saveError = null;
    },
    deleteRoleRequest(_state, _action: PayloadAction<number>) {},
    saveRoleSuccess(state) {
      state.saveStatus = "saved";
    },
    saveRoleFailure(state, action: PayloadAction<string>) {
      state.saveStatus = "error";
      state.saveError = action.payload;
    },
    deleteRoleSuccess(state, action: PayloadAction<number>) {
      state.items = state.items.filter((r) => r.id !== action.payload);
    },
    deleteRoleFailure(state, action: PayloadAction<string>) {
      state.error = action.payload;
    },
    resetSaveStatus(state) {
      state.saveStatus = "idle";
      state.saveError = null;
    },
  },
});

export const {
  fetchRolesRequest,
  fetchRolesSuccess,
  fetchRolesFailure,
  createRoleRequest,
  updateRoleRequest,
  deleteRoleRequest,
  saveRoleSuccess,
  saveRoleFailure,
  deleteRoleSuccess,
  deleteRoleFailure,
  resetSaveStatus,
} = rolesSlice.actions;

export default rolesSlice.reducer;
