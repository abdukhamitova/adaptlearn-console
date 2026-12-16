import { createSlice, createAsyncThunk, createEntityAdapter, createSelector } from '@reduxjs/toolkit';
import { learnersApi } from '../api/learnersApi';
import { addAsyncCases, createAsyncState, AsyncStatus } from '../../../shared/model/asyncState';
import {
  accuracy, averageResponseMs, dailyTrend, inputModeBreakdown, riskLevel, topicMastery,
} from '../lib/behaviorMetrics';

export const fetchLearners = createAsyncThunk('learners/fetchAll', () => learnersApi.getLearners());

export const fetchAttempts = createAsyncThunk(
  'learners/fetchAttempts',
  async (learnerId) => ({ learnerId, attempts: await learnersApi.getAttempts(learnerId) }),
);

const learnersAdapter = createEntityAdapter();

const learnersSlice = createSlice({
  name: 'learners',
  initialState: learnersAdapter.getInitialState({
    request: createAsyncState(),
    attemptsByLearner: {}, // learnerId -> { status, error, items }
  }),
  reducers: {},
  extraReducers: (builder) => {
    addAsyncCases(builder, fetchLearners, 'request', (state, { payload }) => {
      learnersAdapter.setAll(state, payload);
    });
    // Per-learner async state (keyed), so loading one learner never blocks another.
    builder
      .addCase(fetchAttempts.pending, (state, { meta }) => {
        state.attemptsByLearner[meta.arg] = { status: AsyncStatus.LOADING, error: null, items: [] };
      })
      .addCase(fetchAttempts.fulfilled, (state, { payload }) => {
        state.attemptsByLearner[payload.learnerId] = { status: AsyncStatus.SUCCEEDED, error: null, items: payload.attempts };
      })
      .addCase(fetchAttempts.rejected, (state, { meta, error }) => {
        state.attemptsByLearner[meta.arg] = { status: AsyncStatus.FAILED, error: error.message, items: [] };
      });
  },
});

export default learnersSlice.reducer;

const adapterSelectors = learnersAdapter.getSelectors((s) => s.learners);
export const selectAllLearners = adapterSelectors.selectAll;
export const selectLearnerById = adapterSelectors.selectById;
export const selectLearnersRequest = (s) => s.learners.request;

const EMPTY = { status: AsyncStatus.IDLE, error: null, items: [] };
export const selectAttemptsState = (s, id) => s.learners.attemptsByLearner[id] ?? EMPTY;

/** Memoised derived analytics: recomputed only when attempts change. */
export const selectLearnerAnalytics = createSelector(
  [(s, id) => selectAttemptsState(s, id).items],
  (attempts) => ({
    accuracy: accuracy(attempts),
    avgResponseMs: averageResponseMs(attempts),
    mastery: topicMastery(attempts),
    trend: dailyTrend(attempts),
    inputModes: inputModeBreakdown(attempts),
    risk: riskLevel(attempts),
    total: attempts.length,
  }),
);
