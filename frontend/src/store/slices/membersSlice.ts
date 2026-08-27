import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Member, MemberPayload } from "../../api";

export type SaveStatus = "idle" | "saving" | "saved" | "error";

interface MembersState {
  items: Member[];
  loading: boolean;
  error: string | null;
  saveStatus: SaveStatus;
  saveError: string | null;
}

const initialState: MembersState = {
  items: [],
  loading: false,
  error: null,
  saveStatus: "idle",
  saveError: null,
};

const membersSlice = createSlice({
  name: "members",
  initialState,
  reducers: {
    fetchMembersRequest(state) {
      state.loading = true;
      state.error = null;
    },
    fetchMembersSuccess(state, action: PayloadAction<Member[]>) {
      state.items = action.payload;
      state.loading = false;
    },
    fetchMembersFailure(state, action: PayloadAction<string>) {
      state.loading = false;
      state.error = action.payload;
    },
    createMemberRequest(state, _action: PayloadAction<MemberPayload>) {
      state.saveStatus = "saving";
      state.saveError = null;
    },
    updateMemberRequest(state, _action: PayloadAction<{ id: number; payload: MemberPayload }>) {
      state.saveStatus = "saving";
      state.saveError = null;
    },
    deleteMemberRequest(_state, _action: PayloadAction<number>) {},
    saveMemberSuccess(state) {
      state.saveStatus = "saved";
    },
    saveMemberFailure(state, action: PayloadAction<string>) {
      state.saveStatus = "error";
      state.saveError = action.payload;
    },
    deleteMemberSuccess(state, action: PayloadAction<number>) {
      state.items = state.items.filter((m) => m.id !== action.payload);
    },
    deleteMemberFailure(state, action: PayloadAction<string>) {
      state.error = action.payload;
    },
    resetSaveStatus(state) {
      state.saveStatus = "idle";
      state.saveError = null;
    },
  },
});

export const {
  fetchMembersRequest, fetchMembersSuccess, fetchMembersFailure,
  createMemberRequest, updateMemberRequest, deleteMemberRequest,
  saveMemberSuccess, saveMemberFailure,
  deleteMemberSuccess, deleteMemberFailure,
  resetSaveStatus,
} = membersSlice.actions;

export default membersSlice.reducer;
