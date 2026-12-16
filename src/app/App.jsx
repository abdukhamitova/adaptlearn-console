import { useEffect } from 'react';
import { Provider, useSelector } from 'react-redux';
import { RouterProvider } from 'react-router-dom';
import { store } from './store';
import { router } from './router';
import { selectTheme } from '../features/settings';
import { Spinner } from '../shared/ui';
import './styles.css';

function ThemedRouter() {
  const theme = useSelector(selectTheme);
  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  return <RouterProvider router={router} fallbackElement={<Spinner />} />;
}

export function App() {
  return (
    <Provider store={store}>
      <ThemedRouter />
    </Provider>
  );
}
