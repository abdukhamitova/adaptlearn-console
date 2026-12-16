import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { dashboardApi } from '../api/dashboardApi';
import { addAsyncCases, createAsyncState } from '../../../shared/model/asyncState';

export const fetchSummary = createAsyncThunk('dashboard/fetchSummary', () => dashboardApi.getSummary());

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState: { summary: null, request: createAsyncState() },
  reducers: {},
  extraReducers: (builder) => {
    addAsyncCases(builder, fetchSummary, 'request', (state, { payload }) => {
      state.summary = payload;
    });
  },
});

export default dashboardSlice.reducer;
export const selectSummary = (s) => s.dashboard.summary;
export const selectSummaryRequest = (s) => s.dashboard.request;
