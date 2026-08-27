import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { UserOut, UserCreate, UserUpdate, Role } from "../../api";

export type SaveStatus = "idle" | "saving" | "saved" | "error";

interface UsersState {
  users: UserOut[];
  roles: Role[];
  loading: boolean;
  error: string | null;
  saveStatus: SaveStatus;
  saveError: string | null;
}

const initialState: UsersState = {
  users: [],
  roles: [],
  loading: false,
  error: null,
  saveStatus: "idle",
  saveError: null,
};

const usersSlice = createSlice({
  name: "users",
  initialState,
  reducers: {
    fetchUsersRequest(state) {
      state.loading = true;
      state.error = null;
    },
    fetchUsersSuccess(state, action: PayloadAction<{ users: UserOut[]; roles: Role[] }>) {
      state.users = action.payload.users;
      state.roles = action.payload.roles;
      state.loading = false;
    },
    fetchUsersFailure(state, action: PayloadAction<string>) {
      state.loading = false;
      state.error = action.payload;
    },
    createUserRequest(state, _action: PayloadAction<UserCreate>) {
      state.saveStatus = "saving";
      state.saveError = null;
    },
    updateUserRequest(state, _action: PayloadAction<{ id: number; payload: UserUpdate }>) {
      state.saveStatus = "saving";
      state.saveError = null;
    },
    deleteUserRequest(_state, _action: PayloadAction<number>) {},
    saveUserSuccess(state) {
      state.saveStatus = "saved";
    },
    saveUserFailure(state, action: PayloadAction<string>) {
      state.saveStatus = "error";
      state.saveError = action.payload;
    },
    deleteUserSuccess(state, action: PayloadAction<number>) {
      state.users = state.users.filter((u) => u.id !== action.payload);
    },
    deleteUserFailure(state, action: PayloadAction<string>) {
      state.error = action.payload;
    },
    resetSaveStatus(state) {
      state.saveStatus = "idle";
      state.saveError = null;
    },
  },
});

export const {
  fetchUsersRequest, fetchUsersSuccess, fetchUsersFailure,
  createUserRequest, updateUserRequest, deleteUserRequest,
  saveUserSuccess, saveUserFailure,
  deleteUserSuccess, deleteUserFailure,
  resetSaveStatus,
} = usersSlice.actions;

export default usersSlice.reducer;
