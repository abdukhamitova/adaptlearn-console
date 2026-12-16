import { createSlice, createAsyncThunk, createEntityAdapter, createSelector } from '@reduxjs/toolkit';
import { contentApi } from '../api/contentApi';
import { addAsyncCases, createAsyncState } from '../../../shared/model/asyncState';
import { canTransition, CONTENT_STATUSES } from '../lib/workflow';

export const fetchContent = createAsyncThunk('content/fetchAll', () => contentApi.list());
export const createUnit = createAsyncThunk('content/create', (unit) => contentApi.create(unit));
export const deleteUnit = createAsyncThunk('content/delete', async (id) => { await contentApi.remove(id); return id; });

/** Business rule is checked BEFORE the request, so invalid transitions never reach the API. */
export const changeStatus = createAsyncThunk(
  'content/changeStatus',
  ({ id, to }) => contentApi.update(id, { status: to }),
  {
    condition: ({ id, to }, { getState }) => {
      const unit = getState().content.entities[id];
      return Boolean(unit) && canTransition(unit.status, to);
    },
  },
);

const adapter = createEntityAdapter({ sortComparer: (a, b) => a.title.localeCompare(b.title) });

const contentSlice = createSlice({
  name: 'content',
  initialState: adapter.getInitialState({
    request: createAsyncState(),
    mutation: createAsyncState(),
    filter: { subject: 'all' },
  }),
  reducers: {
    subjectFilterChanged(state, { payload }) {
      state.filter.subject = payload;
    },
  },
  extraReducers: (builder) => {
    addAsyncCases(builder, fetchContent, 'request', (state, { payload }) => adapter.setAll(state, payload));
    addAsyncCases(builder, createUnit, 'mutation', (state, { payload }) => adapter.addOne(state, payload));
    addAsyncCases(builder, deleteUnit, 'mutation', (state, { payload }) => adapter.removeOne(state, payload));
    addAsyncCases(builder, changeStatus, 'mutation', (state, { payload }) => adapter.upsertOne(state, payload));
  },
});

export const { subjectFilterChanged } = contentSlice.actions;
export default contentSlice.reducer;

const sel = adapter.getSelectors((s) => s.content);
export const selectAllUnits = sel.selectAll;
export const selectContentRequest = (s) => s.content.request;
export const selectContentMutation = (s) => s.content.mutation;
export const selectSubjectFilter = (s) => s.content.filter.subject;

/** Units grouped into board columns, after the subject filter. */
export const selectBoard = createSelector([selectAllUnits, selectSubjectFilter], (units, subject) => {
  const visible = subject === 'all' ? units : units.filter((u) => u.subject === subject);
  return CONTENT_STATUSES.map((status) => ({ status, units: visible.filter((u) => u.status === status) }));
});
