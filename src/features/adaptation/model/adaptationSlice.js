import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { adaptationApi } from '../api/adaptationApi';
import { addAsyncCases, createAsyncState } from '../../../shared/model/asyncState';
import { DEFAULT_RULES } from '../lib/adaptationEngine';

export const fetchRules = createAsyncThunk('adaptation/fetchRules', () => adaptationApi.getRules());
export const saveRules = createAsyncThunk('adaptation/saveRules', (rules) => adaptationApi.saveRules(rules));

const adaptationSlice = createSlice({
  name: 'adaptation',
  initialState: { rules: DEFAULT_RULES, request: createAsyncState(), saveRequest: createAsyncState() },
  reducers: {},
  extraReducers: (builder) => {
    addAsyncCases(builder, fetchRules, 'request', (state, { payload }) => { state.rules = payload; });
    addAsyncCases(builder, saveRules, 'saveRequest', (state, { payload }) => { state.rules = payload; });
  },
});

export default adaptationSlice.reducer;
export const selectRules = (s) => s.adaptation.rules;
export const selectRulesRequest = (s) => s.adaptation.request;
export const selectSaveRulesRequest = (s) => s.adaptation.saveRequest;
