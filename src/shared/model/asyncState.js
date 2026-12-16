/**
 * One shape for every asynchronous request in the store:
 *   { status: 'idle' | 'loading' | 'succeeded' | 'failed', error: string | null }
 * Using the same shape everywhere makes state transitions predictable and lets
 * shared UI (AsyncBoundary) render loading / error / success uniformly.
 */
export const AsyncStatus = Object.freeze({
  IDLE: 'idle',
  LOADING: 'loading',
  SUCCEEDED: 'succeeded',
  FAILED: 'failed',
});

export const createAsyncState = () => ({ status: AsyncStatus.IDLE, error: null });

/**
 * Registers pending / fulfilled / rejected reducers for a thunk.
 * @param builder   RTK extraReducers builder
 * @param thunk     createAsyncThunk result
 * @param key       name of the async-state field in the slice (e.g. 'request')
 * @param onFulfilled optional (state, action) => void for the success payload
 */
export function addAsyncCases(builder, thunk, key, onFulfilled) {
  builder
    .addCase(thunk.pending, (state) => {
      state[key].status = AsyncStatus.LOADING;
      state[key].error = null;
    })
    .addCase(thunk.fulfilled, (state, action) => {
      state[key].status = AsyncStatus.SUCCEEDED;
      if (onFulfilled) onFulfilled(state, action);
    })
    .addCase(thunk.rejected, (state, action) => {
      state[key].status = AsyncStatus.FAILED;
      state[key].error = action.error?.message ?? 'Unknown error';
    });
}
