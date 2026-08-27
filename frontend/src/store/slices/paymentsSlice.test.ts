import { describe, it, expect } from "vitest";
import paymentsReducer, {
  fetchPaymentsRequest,
  fetchPaymentsSuccess,
  fetchPaymentsFailure,
  savePaymentSuccess,
  savePaymentFailure,
  deletePaymentSuccess,
} from "./paymentsSlice";
import { Payment } from "../../api";

const mockPayment: Payment = {
  id: 1,
  member_id: 1,
  amount: 150,
  payment_date: "2026-05-01",
  period: "2026/2027",
  notes: "Quota annuale",
  created_at: "2026-05-01T10:00:00Z",
  created_by: "admin@admin.it",
};

describe("paymentsSlice", () => {
  it("handles payments CRUD lifecycle", () => {
    let state = paymentsReducer(undefined, fetchPaymentsRequest(1));
    expect(state.loading).toBe(true);

    state = paymentsReducer(state, fetchPaymentsSuccess([mockPayment]));
    expect(state.loading).toBe(false);
    expect(state.items).toHaveLength(1);

    state = paymentsReducer(state, savePaymentSuccess());
    expect(state.saveStatus).toBe("saved");

    state = paymentsReducer(state, deletePaymentSuccess(1));
    expect(state.items).toHaveLength(0);

    state = paymentsReducer(state, savePaymentFailure("Save error"));
    expect(state.saveStatus).toBe("error");

    state = paymentsReducer(state, fetchPaymentsFailure("Error"));
    expect(state.error).toBe("Error");
  });
});
