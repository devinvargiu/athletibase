import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { MemberSummary } from "../../api";

interface DashboardState {
  summary: MemberSummary | null;
  loading: boolean;
  error: string | null;
}

const initialState: DashboardState = {
  summary: null,
  loading: false,
  error: null,
};

const dashboardSlice = createSlice({
  name: "dashboard",
  initialState,
  reducers: {
    fetchSummaryRequest(state) {
      state.loading = true;
      state.error = null;
    },
    fetchSummarySuccess(state, action: PayloadAction<MemberSummary>) {
      state.summary = action.payload;
      state.loading = false;
    },
    fetchSummaryFailure(state, action: PayloadAction<string>) {
      state.loading = false;
      state.error = action.payload;
    },
  },
});

export const { fetchSummaryRequest, fetchSummarySuccess, fetchSummaryFailure } = dashboardSlice.actions;
export default dashboardSlice.reducer;
