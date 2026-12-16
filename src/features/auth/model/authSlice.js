import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { authApi } from '../api/authApi';
import { addAsyncCases, createAsyncState } from '../../../shared/model/asyncState';
import { loadJSON } from '../../../shared/lib/storage';

export const SESSION_KEY = 'adaptlearn.session';

export const login = createAsyncThunk('auth/login', (credentials) => authApi.login(credentials));
export const fetchProfile = createAsyncThunk('auth/fetchProfile', () => authApi.getProfile());
export const updateProfile = createAsyncThunk('auth/updateProfile', (changes) => authApi.updateProfile(changes));

const saved = loadJSON(SESSION_KEY, null);

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    token: saved?.token ?? null,
    user: saved?.user ?? null,
    loginRequest: createAsyncState(),
    profileRequest: createAsyncState(),
    saveRequest: createAsyncState(),
  },
  reducers: {
    logout(state) {
      state.token = null;
      state.user = null;
      state.loginRequest = createAsyncState();
      state.profileRequest = createAsyncState();
    },
  },
  extraReducers: (builder) => {
    addAsyncCases(builder, login, 'loginRequest', (state, { payload }) => {
      state.token = payload.token;
      state.user = payload.user;
    });
    addAsyncCases(builder, fetchProfile, 'profileRequest', (state, { payload }) => {
      state.user = payload;
    });
    addAsyncCases(builder, updateProfile, 'saveRequest', (state, { payload }) => {
      state.user = payload;
    });
  },
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;

// Selectors: the only way other layers read auth state.
export const selectIsAuthenticated = (s) => Boolean(s.auth.token);
export const selectCurrentUser = (s) => s.auth.user;
export const selectToken = (s) => s.auth.token;
export const selectLoginRequest = (s) => s.auth.loginRequest;
export const selectProfileRequest = (s) => s.auth.profileRequest;
export const selectSaveProfileRequest = (s) => s.auth.saveRequest;
