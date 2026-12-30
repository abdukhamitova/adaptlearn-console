import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { attemptsApi } from '../api/attemptsApi';
import { addAsyncCases, createAsyncState } from '../../../shared/model/asyncState';

export const fetchAttemptLog = createAsyncThunk('attempts/fetchAll', () => attemptsApi.getAll());

const attemptsSlice = createSlice({
  name: 'attempts',
  initialState: { request: createAsyncState(), items: [], flagged: {} },
  reducers: {
    /** Marks an attempt for manual review by the researcher. */
    flagToggled(state, { payload: id }) {
      if (state.flagged[id]) delete state.flagged[id];
      else state.flagged[id] = true;
    },
  },
  extraReducers: (builder) => {
    addAsyncCases(builder, fetchAttemptLog, 'request', (state, { payload }) => { state.items = payload; });
  },
});

export const { flagToggled } = attemptsSlice.actions;
export default attemptsSlice.reducer;

export const selectAttemptItems = (s) => s.attempts.items;
export const selectFlagged = (s) => s.attempts.flagged;
export const selectAttemptLogRequest = (s) => s.attempts.request;
