import { call, put, takeLatest } from "redux-saga/effects";
import { SagaIterator } from "redux-saga";
import { getAuditLogs, getApiError } from "../../api";
import { fetchAuditRequest, fetchAuditSuccess, fetchAuditFailure } from "../slices/auditSlice";

function* handleFetch(): SagaIterator {
  try {
    const data = yield call(getAuditLogs);
    yield put(fetchAuditSuccess(data));
  } catch (e) {
    yield put(fetchAuditFailure(getApiError(e)));
  }
}

export default function* auditSaga(): SagaIterator {
  yield takeLatest(fetchAuditRequest.type, handleFetch);
}
