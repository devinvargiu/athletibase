import { call, put, takeLatest } from "redux-saga/effects";
import type { SagaIterator } from "redux-saga";
import { PayloadAction } from "@reduxjs/toolkit";
import { getPreferences, updatePreferences, UserPreferenceUpdate, getApiError } from "../../api";
import {
  fetchPreferencesRequest, fetchPreferencesSuccess, fetchPreferencesFailure,
  updatePreferencesRequest, updatePreferencesSuccess, updatePreferencesFailure,
} from "../slices/preferencesSlice";
import i18n from "../../i18n";

function* handleFetch(): SagaIterator {
  try {
    const prefs: Awaited<ReturnType<typeof getPreferences>> = yield call(getPreferences);
    yield put(fetchPreferencesSuccess(prefs));
    yield call([i18n, i18n.changeLanguage], prefs.language);
  } catch (e) {
    yield put(fetchPreferencesFailure(getApiError(e)));
  }
}

function* handleUpdate(action: PayloadAction<UserPreferenceUpdate>): SagaIterator {
  try {
    const prefs: Awaited<ReturnType<typeof updatePreferences>> = yield call(updatePreferences, action.payload);
    yield put(updatePreferencesSuccess(prefs));
    yield call([i18n, i18n.changeLanguage], prefs.language);
  } catch (e) {
    yield put(updatePreferencesFailure(getApiError(e)));
  }
}

export default function* preferencesSaga(): SagaIterator {
  yield takeLatest(fetchPreferencesRequest.type, handleFetch);
  yield takeLatest(updatePreferencesRequest.type, handleUpdate);
}
