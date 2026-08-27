import { describe, it, expect } from "vitest";
import rolesReducer, {
  fetchRolesRequest,
  fetchRolesSuccess,
  fetchRolesFailure,
  deleteRoleSuccess,
} from "./rolesSlice";
import { Role } from "../../api";

const mockRole: Role = {
  id: 1,
  name: "Coach",
  is_system: false,
  permissions: ["members:read"],
};

describe("rolesSlice", () => {
  it("handles roles state operations", () => {
    let state = rolesReducer(undefined, fetchRolesRequest());
    expect(state.loading).toBe(true);

    state = rolesReducer(state, fetchRolesSuccess([mockRole]));
    expect(state.loading).toBe(false);
    expect(state.items).toHaveLength(1);

    state = rolesReducer(state, deleteRoleSuccess(1));
    expect(state.items).toHaveLength(0);

    state = rolesReducer(state, fetchRolesFailure("Error"));
    expect(state.error).toBe("Error");
  });
});
