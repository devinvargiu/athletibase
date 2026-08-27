import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { AuditLog } from "../../api";

interface AuditState {
  items: AuditLog[];
  loading: boolean;
  error: string | null;
}

const initialState: AuditState = {
  items: [],
  loading: false,
  error: null,
};

const auditSlice = createSlice({
  name: "audit",
  initialState,
  reducers: {
    fetchAuditRequest(state) {
      state.loading = true;
      state.error = null;
    },
    fetchAuditSuccess(state, action: PayloadAction<AuditLog[]>) {
      state.items = action.payload;
      state.loading = false;
    },
    fetchAuditFailure(state, action: PayloadAction<string>) {
      state.loading = false;
      state.error = action.payload;
    },
  },
});

export const { fetchAuditRequest, fetchAuditSuccess, fetchAuditFailure } = auditSlice.actions;

export default auditSlice.reducer;
