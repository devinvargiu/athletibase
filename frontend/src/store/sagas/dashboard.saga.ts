import { call, put, takeLatest } from "redux-saga/effects";
import type { SagaIterator } from "redux-saga";
import { getMembersSummary, getApiError } from "../../api";
import { fetchSummaryRequest, fetchSummarySuccess, fetchSummaryFailure } from "../slices/dashboardSlice";

function* handleFetch(): SagaIterator {
  try {
    const summary: Awaited<ReturnType<typeof getMembersSummary>> = yield call(getMembersSummary);
    yield put(fetchSummarySuccess(summary));
  } catch (e) {
    yield put(fetchSummaryFailure(getApiError(e)));
  }
}

export default function* dashboardSaga(): SagaIterator {
  yield takeLatest(fetchSummaryRequest.type, handleFetch);
}
