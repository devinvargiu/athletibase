import { call, put, takeLatest, takeEvery } from "redux-saga/effects";
import { SagaIterator } from "redux-saga";
import { PayloadAction } from "@reduxjs/toolkit";
import {
  getGroups, createGroup, updateGroup, deleteGroup, getGroupMembers,
  getApiError, GroupPayload,
} from "../../api";
import {
  fetchGroupsRequest, fetchGroupsSuccess, fetchGroupsFailure,
  createGroupRequest, updateGroupRequest, saveGroupSuccess, saveGroupFailure,
  deleteGroupRequest, deleteGroupSuccess, deleteGroupFailure,
  fetchGroupMembersRequest, fetchGroupMembersSuccess, fetchGroupMembersFailure,
} from "../slices/groupsSlice";

function* handleFetch(): SagaIterator {
  try {
    const data = yield call(getGroups);
    yield put(fetchGroupsSuccess(data));
  } catch (e) {
    yield put(fetchGroupsFailure(getApiError(e)));
  }
}

function* handleCreate(action: PayloadAction<GroupPayload>): SagaIterator {
  try {
    yield call(createGroup, action.payload);
    yield put(saveGroupSuccess());
    yield put(fetchGroupsRequest());
  } catch (e) {
    yield put(saveGroupFailure(getApiError(e)));
  }
}

function* handleUpdate(action: PayloadAction<{ id: number; payload: GroupPayload }>): SagaIterator {
  try {
    yield call(updateGroup, action.payload.id, action.payload.payload);
    yield put(saveGroupSuccess());
    yield put(fetchGroupsRequest());
  } catch (e) {
    yield put(saveGroupFailure(getApiError(e)));
  }
}

function* handleDelete(action: PayloadAction<number>): SagaIterator {
  try {
    yield call(deleteGroup, action.payload);
    yield put(deleteGroupSuccess(action.payload));
  } catch (e) {
    yield put(deleteGroupFailure(getApiError(e)));
  }
}

function* handleFetchMembers(action: PayloadAction<number>): SagaIterator {
  try {
    const data = yield call(getGroupMembers, action.payload);
    yield put(fetchGroupMembersSuccess(data));
  } catch (e) {
    yield put(fetchGroupMembersFailure(getApiError(e)));
  }
}

export default function* groupsSaga(): SagaIterator {
  yield takeLatest(fetchGroupsRequest.type, handleFetch);
  yield takeLatest(createGroupRequest.type, handleCreate);
  yield takeLatest(updateGroupRequest.type, handleUpdate);
  yield takeEvery(deleteGroupRequest.type, handleDelete);
  yield takeLatest(fetchGroupMembersRequest.type, handleFetchMembers);
}
