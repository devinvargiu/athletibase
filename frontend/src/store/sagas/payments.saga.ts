import { call, put, takeLatest, takeEvery } from "redux-saga/effects";
import { SagaIterator } from "redux-saga";
import { PayloadAction } from "@reduxjs/toolkit";
import { getPayments, createPayment, updatePayment, deletePayment, getApiError, PaymentPayload } from "../../api";
import {
  fetchPaymentsRequest, fetchPaymentsSuccess, fetchPaymentsFailure,
  createPaymentRequest, updatePaymentRequest, deletePaymentRequest,
  savePaymentSuccess, savePaymentFailure,
  deletePaymentSuccess, deletePaymentFailure,
} from "../slices/paymentsSlice";

function* handleFetch(action: PayloadAction<number>): SagaIterator {
  try {
    const data = yield call(getPayments, action.payload);
    yield put(fetchPaymentsSuccess(data));
  } catch (e) {
    yield put(fetchPaymentsFailure(getApiError(e)));
  }
}

function* handleCreate(
  action: PayloadAction<{ memberId: number; payload: PaymentPayload }>
): SagaIterator {
  try {
    yield call(createPayment, action.payload.memberId, action.payload.payload);
    yield put(savePaymentSuccess());
    yield put(fetchPaymentsRequest(action.payload.memberId));
  } catch (e) {
    yield put(savePaymentFailure(getApiError(e)));
  }
}

function* handleUpdate(
  action: PayloadAction<{ memberId: number; paymentId: number; payload: PaymentPayload }>
): SagaIterator {
  try {
    yield call(updatePayment, action.payload.memberId, action.payload.paymentId, action.payload.payload);
    yield put(savePaymentSuccess());
    yield put(fetchPaymentsRequest(action.payload.memberId));
  } catch (e) {
    yield put(savePaymentFailure(getApiError(e)));
  }
}

function* handleDelete(
  action: PayloadAction<{ memberId: number; paymentId: number }>
): SagaIterator {
  try {
    yield call(deletePayment, action.payload.memberId, action.payload.paymentId);
    yield put(deletePaymentSuccess(action.payload.paymentId));
  } catch (e) {
    yield put(deletePaymentFailure(getApiError(e)));
  }
}

export default function* paymentsSaga(): SagaIterator {
  yield takeLatest(fetchPaymentsRequest.type, handleFetch);
  yield takeLatest(createPaymentRequest.type, handleCreate);
  yield takeLatest(updatePaymentRequest.type, handleUpdate);
  yield takeEvery(deletePaymentRequest.type, handleDelete);
}
