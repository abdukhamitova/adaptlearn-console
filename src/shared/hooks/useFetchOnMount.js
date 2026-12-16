import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AsyncStatus } from '../model/asyncState';

/**
 * Reusable hook: dispatches `thunkCreator(arg)` once when the data has not
 * been loaded yet, and returns { status, error, reload }.
 * Containers use it instead of writing the same useEffect in every feature.
 */
export function useFetchOnMount(thunkCreator, selectAsyncState, arg) {
  const dispatch = useDispatch();
  const { status, error } = useSelector(selectAsyncState);

  useEffect(() => {
    if (status === AsyncStatus.IDLE) dispatch(thunkCreator(arg));
  }, [dispatch, thunkCreator, status, arg]);

  const reload = () => dispatch(thunkCreator(arg));
  return { status, error, reload };
}
