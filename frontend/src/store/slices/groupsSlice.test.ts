import { describe, it, expect } from "vitest";
import groupsReducer, {
  fetchGroupsRequest,
  fetchGroupsSuccess,
  fetchGroupsFailure,
  deleteGroupSuccess,
} from "./groupsSlice";
import { Group } from "../../api/groups";

const mockGroup: Group = {
  id: 1,
  name: "Under 15",
  description: "Squadra U15",
  type: "dynamic",
  sport: "baseball",
  created_at: "2026-01-01T00:00:00Z",
  created_by: "admin@admin.it",
  updated_at: null,
  updated_by: null,
  member_count: 12,
  rules: [],
};

describe("groupsSlice", () => {
  it("handles groups state management", () => {
    let state = groupsReducer(undefined, fetchGroupsRequest());
    expect(state.loading).toBe(true);

    state = groupsReducer(state, fetchGroupsSuccess([mockGroup]));
    expect(state.loading).toBe(false);
    expect(state.items).toHaveLength(1);

    state = groupsReducer(state, deleteGroupSuccess(1));
    expect(state.items).toHaveLength(0);

    state = groupsReducer(state, fetchGroupsFailure("Failed to load"));
    expect(state.error).toBe("Failed to load");
  });
});
