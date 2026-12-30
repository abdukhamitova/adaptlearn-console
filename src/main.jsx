import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './app/App';
import './shared/perf'; // reads ?perf=1 before the router changes the URL

/** Start the mock REST API (Mock Service Worker) before the first request. */
async function enableMocks() {
  const { worker } = await import('./mocks/browser');
  await worker.start({ onUnhandledRequest: 'bypass', quiet: true });
}

enableMocks().then(() => {
  ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode><App /></React.StrictMode>,
  );
});
