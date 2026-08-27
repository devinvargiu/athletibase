import { call, put, takeLatest, takeEvery } from "redux-saga/effects";
import { SagaIterator } from "redux-saga";
import { PayloadAction } from "@reduxjs/toolkit";
import { getMembers, createMember, updateMember, deleteMember, getApiError, MemberPayload } from "../../api";
import {
  fetchMembersRequest, fetchMembersSuccess, fetchMembersFailure,
  createMemberRequest, updateMemberRequest, deleteMemberRequest,
  saveMemberSuccess, saveMemberFailure,
  deleteMemberSuccess, deleteMemberFailure,
} from "../slices/membersSlice";

function* handleFetch(): SagaIterator {
  try {
    const data = yield call(getMembers);
    yield put(fetchMembersSuccess(data));
  } catch (e) {
    yield put(fetchMembersFailure(getApiError(e)));
  }
}

function* handleCreate(action: PayloadAction<MemberPayload>): SagaIterator {
  try {
    yield call(createMember, action.payload);
    yield put(saveMemberSuccess());
    yield put(fetchMembersRequest());
  } catch (e) {
    yield put(saveMemberFailure(getApiError(e)));
  }
}

function* handleUpdate(action: PayloadAction<{ id: number; payload: MemberPayload }>): SagaIterator {
  try {
    yield call(updateMember, action.payload.id, action.payload.payload);
    yield put(saveMemberSuccess());
    yield put(fetchMembersRequest());
  } catch (e) {
    yield put(saveMemberFailure(getApiError(e)));
  }
}

function* handleDelete(action: PayloadAction<number>): SagaIterator {
  try {
    yield call(deleteMember, action.payload);
    yield put(deleteMemberSuccess(action.payload));
  } catch (e) {
    yield put(deleteMemberFailure(getApiError(e)));
  }
}

export default function* membersSaga(): SagaIterator {
  yield takeLatest(fetchMembersRequest.type, handleFetch);
  yield takeLatest(createMemberRequest.type, handleCreate);
  yield takeLatest(updateMemberRequest.type, handleUpdate);
  yield takeEvery(deleteMemberRequest.type, handleDelete);
}
