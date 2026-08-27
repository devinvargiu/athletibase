import { combineReducers } from "@reduxjs/toolkit";
import membersReducer from "./slices/membersSlice";
import usersReducer from "./slices/usersSlice";
import rolesReducer from "./slices/rolesSlice";
import auditReducer from "./slices/auditSlice";
import paymentsReducer from "./slices/paymentsSlice";
import settingsReducer from "./slices/settingsSlice";
import preferencesReducer from "./slices/preferencesSlice";
import groupsReducer from "./slices/groupsSlice";
import dashboardReducer from "./slices/dashboardSlice";

const rootReducer = combineReducers({
  members: membersReducer,
  users: usersReducer,
  roles: rolesReducer,
  audit: auditReducer,
  payments: paymentsReducer,
  settings: settingsReducer,
  preferences: preferencesReducer,
  groups: groupsReducer,
  dashboard: dashboardReducer,
});

export default rootReducer;
