import { createSlice, createAsyncThunk, nanoid } from '@reduxjs/toolkit';
import { notificationsApi } from '../api/notificationsApi';
import { addAsyncCases, createAsyncState } from '../../../shared/model/asyncState';

export const fetchNotifications = createAsyncThunk('notifications/fetch', () => notificationsApi.list());

const MAX_ITEMS = 50;

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState: { items: [], request: createAsyncState() },
  reducers: {
    /**
     * Public action other parts of the app use to notify the user.
     * `prepare` fills id/time so callers only pass { type, text }.
     */
    notificationAdded: {
      reducer(state, { payload }) {
        state.items.unshift(payload);
        state.items = state.items.slice(0, MAX_ITEMS);
      },
      prepare({ type = 'info', text, source = 'system' }) {
        return { payload: { id: nanoid(), type, text, source, createdAt: new Date().toISOString(), read: false } };
      },
    },
    notificationRead(state, { payload: id }) {
      const n = state.items.find((i) => i.id === id);
      if (n) n.read = true;
    },
    allNotificationsRead(state) {
      state.items.forEach((n) => { n.read = true; });
    },
  },
  extraReducers: (builder) => {
    addAsyncCases(builder, fetchNotifications, 'request', (state, { payload }) => {
      const known = new Set(state.items.map((i) => i.id));
      state.items = [...state.items, ...payload.filter((p) => !known.has(p.id))]
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    });
  },
});

export const { notificationAdded, notificationRead, allNotificationsRead } = notificationsSlice.actions;
export default notificationsSlice.reducer;

export const selectNotifications = (s) => s.notifications.items;
export const selectUnreadCount = (s) => s.notifications.items.filter((n) => !n.read).length;
export const selectNotificationsRequest = (s) => s.notifications.request;
