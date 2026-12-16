/**
 * Thin HTTP client used by every feature's data-access layer.
 * Features never call fetch() directly: this keeps the transport
 * replaceable (real backend, mock API, retries, auth headers) in one place.
 */
const BASE_URL = '/api';

let simulateErrors = false;
let authToken = null;

/** Called by the app layer when the "simulate API errors" setting changes. */
export function setSimulateErrors(value) {
  simulateErrors = Boolean(value);
}

/** Called by the app layer when the user logs in / out. */
export function setAuthToken(token) {
  authToken = token;
}

export async function http(path, { method = 'GET', body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (authToken) headers.Authorization = `Bearer ${authToken}`;
  if (simulateErrors) headers['x-simulate-error'] = '1';

  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    try {
      const data = await response.json();
      if (data?.message) message = data.message;
    } catch {
      /* body was not JSON */
    }
    throw new Error(message);
  }
  return response.status === 204 ? null : response.json();
}
