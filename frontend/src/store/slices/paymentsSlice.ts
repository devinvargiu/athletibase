import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Payment, PaymentPayload } from "../../api";

export type SaveStatus = "idle" | "saving" | "saved" | "error";

interface PaymentsState {
  items: Payment[];
  memberId: number | null;
  loading: boolean;
  error: string | null;
  saveStatus: SaveStatus;
  saveError: string | null;
}

const initialState: PaymentsState = {
  items: [],
  memberId: null,
  loading: false,
  error: null,
  saveStatus: "idle",
  saveError: null,
};

const paymentsSlice = createSlice({
  name: "payments",
  initialState,
  reducers: {
    fetchPaymentsRequest(state, action: PayloadAction<number>) {
      state.loading = true;
      state.error = null;
      state.memberId = action.payload;
    },
    fetchPaymentsSuccess(state, action: PayloadAction<Payment[]>) {
      state.items = action.payload;
      state.loading = false;
    },
    fetchPaymentsFailure(state, action: PayloadAction<string>) {
      state.loading = false;
      state.error = action.payload;
    },
    createPaymentRequest(state, _action: PayloadAction<{ memberId: number; payload: PaymentPayload }>) {
      state.saveStatus = "saving";
      state.saveError = null;
    },
    updatePaymentRequest(state, _action: PayloadAction<{ memberId: number; paymentId: number; payload: PaymentPayload }>) {
      state.saveStatus = "saving";
      state.saveError = null;
    },
    deletePaymentRequest(_state, _action: PayloadAction<{ memberId: number; paymentId: number }>) {},
    savePaymentSuccess(state) {
      state.saveStatus = "saved";
    },
    savePaymentFailure(state, action: PayloadAction<string>) {
      state.saveStatus = "error";
      state.saveError = action.payload;
    },
    deletePaymentSuccess(state, action: PayloadAction<number>) {
      state.items = state.items.filter((p) => p.id !== action.payload);
    },
    deletePaymentFailure(state, action: PayloadAction<string>) {
      state.error = action.payload;
    },
    resetSaveStatus(state) {
      state.saveStatus = "idle";
      state.saveError = null;
    },
  },
});

export const {
  fetchPaymentsRequest, fetchPaymentsSuccess, fetchPaymentsFailure,
  createPaymentRequest, updatePaymentRequest, deletePaymentRequest,
  savePaymentSuccess, savePaymentFailure,
  deletePaymentSuccess, deletePaymentFailure,
  resetSaveStatus,
} = paymentsSlice.actions;

export default paymentsSlice.reducer;
