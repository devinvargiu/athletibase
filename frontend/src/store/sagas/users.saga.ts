import { call, put, takeLatest, takeEvery } from "redux-saga/effects";
import { SagaIterator } from "redux-saga";
import { PayloadAction } from "@reduxjs/toolkit";
import { getUsers, getRoles, createUser, updateUser, deleteUser, getApiError, UserCreate, UserUpdate } from "../../api";
import {
  fetchUsersRequest, fetchUsersSuccess, fetchUsersFailure,
  createUserRequest, updateUserRequest, deleteUserRequest,
  saveUserSuccess, saveUserFailure,
  deleteUserSuccess, deleteUserFailure,
} from "../slices/usersSlice";

function* handleFetch(): SagaIterator {
  try {
    const [users, roles] = yield call(() => Promise.all([getUsers(), getRoles()]));
    yield put(fetchUsersSuccess({ users, roles }));
  } catch (e) {
    yield put(fetchUsersFailure(getApiError(e)));
  }
}

function* handleCreate(action: PayloadAction<UserCreate>): SagaIterator {
  try {
    yield call(createUser, action.payload);
    yield put(saveUserSuccess());
    yield put(fetchUsersRequest());
  } catch (e) {
    yield put(saveUserFailure(getApiError(e)));
  }
}

function* handleUpdate(action: PayloadAction<{ id: number; payload: UserUpdate }>): SagaIterator {
  try {
    yield call(updateUser, action.payload.id, action.payload.payload);
    yield put(saveUserSuccess());
    yield put(fetchUsersRequest());
  } catch (e) {
    yield put(saveUserFailure(getApiError(e)));
  }
}

function* handleDelete(action: PayloadAction<number>): SagaIterator {
  try {
    yield call(deleteUser, action.payload);
    yield put(deleteUserSuccess(action.payload));
  } catch (e) {
    yield put(deleteUserFailure(getApiError(e)));
  }
}

export default function* usersSaga(): SagaIterator {
  yield takeLatest(fetchUsersRequest.type, handleFetch);
  yield takeLatest(createUserRequest.type, handleCreate);
  yield takeLatest(updateUserRequest.type, handleUpdate);
  yield takeEvery(deleteUserRequest.type, handleDelete);
}
