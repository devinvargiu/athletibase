import { call, put, takeLatest } from "redux-saga/effects";
import { SagaIterator } from "redux-saga";
import { PayloadAction } from "@reduxjs/toolkit";
import { getSettings, updateSettings, triggerBackup, getApiError, SystemConfigUpdate } from "../../api";
import {
  fetchSettingsRequest, fetchSettingsSuccess, fetchSettingsFailure,
  updateSettingsRequest, updateSettingsSuccess, updateSettingsFailure,
  triggerBackupRequest, triggerBackupSuccess, triggerBackupFailure,
} from "../slices/settingsSlice";

function* handleFetch(): SagaIterator {
  try {
    const data = yield call(getSettings);
    yield put(fetchSettingsSuccess(data));
  } catch (e) {
    yield put(fetchSettingsFailure(getApiError(e)));
  }
}

function* handleUpdate(action: PayloadAction<SystemConfigUpdate>): SagaIterator {
  try {
    const data = yield call(updateSettings, action.payload);
    yield put(updateSettingsSuccess(data));
  } catch (e) {
    yield put(updateSettingsFailure(getApiError(e)));
  }
}

function* handleTriggerBackup(): SagaIterator {
  try {
    yield call(triggerBackup);
    yield put(triggerBackupSuccess());
  } catch (e) {
    yield put(triggerBackupFailure(getApiError(e)));
  }
}

export default function* settingsSaga(): SagaIterator {
  yield takeLatest(fetchSettingsRequest.type, handleFetch);
  yield takeLatest(updateSettingsRequest.type, handleUpdate);
  yield takeLatest(triggerBackupRequest.type, handleTriggerBackup);
}
