export const percent = (value) => `${Math.round((value ?? 0) * 100)}%`;
export const seconds = (ms) => `${((ms ?? 0) / 1000).toFixed(1)} s`;
export const shortDate = (iso) =>
  new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
export const dateTime = (iso) =>
  new Date(iso).toLocaleString('en-GB', {
    day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit',
  });
