import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Group, GroupPayload, Member } from "../../api";

export type SaveStatus = "idle" | "saving" | "saved" | "error";

interface GroupsState {
  items: Group[];
  loading: boolean;
  error: string | null;
  saveStatus: SaveStatus;
  saveError: string | null;
  groupMembers: Member[];
  membersLoading: boolean;
}

const initialState: GroupsState = {
  items: [],
  loading: false,
  error: null,
  saveStatus: "idle",
  saveError: null,
  groupMembers: [],
  membersLoading: false,
};

const groupsSlice = createSlice({
  name: "groups",
  initialState,
  reducers: {
    fetchGroupsRequest(state) {
      state.loading = true;
      state.error = null;
    },
    fetchGroupsSuccess(state, action: PayloadAction<Group[]>) {
      state.items = action.payload;
      state.loading = false;
    },
    fetchGroupsFailure(state, action: PayloadAction<string>) {
      state.loading = false;
      state.error = action.payload;
    },
    createGroupRequest(state, _action: PayloadAction<GroupPayload>) {
      state.saveStatus = "saving";
      state.saveError = null;
    },
    updateGroupRequest(state, _action: PayloadAction<{ id: number; payload: GroupPayload }>) {
      state.saveStatus = "saving";
      state.saveError = null;
    },
    saveGroupSuccess(state) {
      state.saveStatus = "saved";
    },
    saveGroupFailure(state, action: PayloadAction<string>) {
      state.saveStatus = "error";
      state.saveError = action.payload;
    },
    deleteGroupRequest(_state, _action: PayloadAction<number>) {},
    deleteGroupSuccess(state, action: PayloadAction<number>) {
      state.items = state.items.filter((g) => g.id !== action.payload);
    },
    deleteGroupFailure(state, action: PayloadAction<string>) {
      state.error = action.payload;
    },
    fetchGroupMembersRequest(state, _action: PayloadAction<number>) {
      state.membersLoading = true;
      state.groupMembers = [];
    },
    fetchGroupMembersSuccess(state, action: PayloadAction<Member[]>) {
      state.groupMembers = action.payload;
      state.membersLoading = false;
    },
    fetchGroupMembersFailure(state, action: PayloadAction<string>) {
      state.membersLoading = false;
      state.error = action.payload;
    },
    resetSaveStatus(state) {
      state.saveStatus = "idle";
      state.saveError = null;
    },
  },
});

export const {
  fetchGroupsRequest, fetchGroupsSuccess, fetchGroupsFailure,
  createGroupRequest, updateGroupRequest, saveGroupSuccess, saveGroupFailure,
  deleteGroupRequest, deleteGroupSuccess, deleteGroupFailure,
  fetchGroupMembersRequest, fetchGroupMembersSuccess, fetchGroupMembersFailure,
  resetSaveStatus,
} = groupsSlice.actions;

export default groupsSlice.reducer;
