import { describe, it, expect } from "vitest";
import usersReducer, {
  fetchUsersRequest,
  fetchUsersSuccess,
  fetchUsersFailure,
  saveUserSuccess,
  saveUserFailure,
  deleteUserSuccess,
} from "./usersSlice";
import { UserOut } from "../../api";

const mockUser: UserOut = {
  id: 1,
  email: "coach@test.it",
  is_active: true,
  role: { id: 1, name: "Coach", is_system: false, permissions: [] },
  created_at: "2026-01-01T00:00:00Z",
  created_by: "admin@admin.it",
  updated_at: null,
  updated_by: null,
};

describe("usersSlice", () => {
  it("handles users lifecycle actions", () => {
    let state = usersReducer(undefined, fetchUsersRequest());
    expect(state.loading).toBe(true);

    state = usersReducer(state, fetchUsersSuccess({ users: [mockUser], roles: [] }));
    expect(state.loading).toBe(false);
    expect(state.users).toHaveLength(1);

    state = usersReducer(state, saveUserSuccess());
    expect(state.saveStatus).toBe("saved");

    state = usersReducer(state, deleteUserSuccess(1));
    expect(state.users).toHaveLength(0);

    state = usersReducer(state, saveUserFailure("Save error"));
    expect(state.saveStatus).toBe("error");

    state = usersReducer(state, fetchUsersFailure("Error"));
    expect(state.error).toBe("Error");
  });
});
