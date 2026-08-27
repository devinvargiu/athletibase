import { all } from "redux-saga/effects";
import membersSaga from "./sagas/members.saga";
import usersSaga from "./sagas/users.saga";
import rolesSaga from "./sagas/roles.saga";
import auditSaga from "./sagas/audit.saga";
import paymentsSaga from "./sagas/payments.saga";
import settingsSaga from "./sagas/settings.saga";
import preferencesSaga from "./sagas/preferences.saga";
import groupsSaga from "./sagas/groups.saga";
import dashboardSaga from "./sagas/dashboard.saga";

export default function* rootSaga() {
  yield all([
    membersSaga(),
    usersSaga(),
    rolesSaga(),
    auditSaga(),
    paymentsSaga(),
    settingsSaga(),
    preferencesSaga(),
    groupsSaga(),
    dashboardSaga(),
  ]);
}
