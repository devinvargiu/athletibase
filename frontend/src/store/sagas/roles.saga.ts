import { call, put, takeLatest, takeEvery } from "redux-saga/effects";
import { SagaIterator } from "redux-saga";
import { PayloadAction } from "@reduxjs/toolkit";
import { getRoles, createRole, updateRole, deleteRole, getApiError } from "../../api";
import {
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
} from "../slices/rolesSlice";

function* handleFetch(): SagaIterator {
  try {
    const data = yield call(getRoles);
    yield put(fetchRolesSuccess(data));
  } catch (e) {
    yield put(fetchRolesFailure(getApiError(e)));
  }
}

function* handleCreate(
  action: PayloadAction<{ name: string; permissions: string[]; can_impersonate_role_ids?: number[] }>
): SagaIterator {
  try {
    yield call(
      createRole,
      action.payload.name,
      action.payload.permissions,
      action.payload.can_impersonate_role_ids || []
    );
    yield put(saveRoleSuccess());
    yield put(fetchRolesRequest());
  } catch (e) {
    yield put(saveRoleFailure(getApiError(e)));
  }
}

function* handleUpdate(
  action: PayloadAction<{
    id: number;
    payload: { name?: string; permissions?: string[]; can_impersonate_role_ids?: number[] };
  }>
): SagaIterator {
  try {
    yield call(updateRole, action.payload.id, action.payload.payload);
    yield put(saveRoleSuccess());
    yield put(fetchRolesRequest());
  } catch (e) {
    yield put(saveRoleFailure(getApiError(e)));
  }
}

function* handleDelete(action: PayloadAction<number>): SagaIterator {
  try {
    yield call(deleteRole, action.payload);
    yield put(deleteRoleSuccess(action.payload));
  } catch (e) {
    yield put(deleteRoleFailure(getApiError(e)));
  }
}

export default function* rolesSaga(): SagaIterator {
  yield takeLatest(fetchRolesRequest.type, handleFetch);
  yield takeLatest(createRoleRequest.type, handleCreate);
  yield takeLatest(updateRoleRequest.type, handleUpdate);
  yield takeEvery(deleteRoleRequest.type, handleDelete);
}
