import { AsyncStatus } from '../model/asyncState';
import { Button } from './Button';

export function Spinner({ label = 'Loading…' }) {
  return (
    <div className="state state--loading" role="status">
      <span className="spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="state state--error" role="alert">
      <strong>Could not load data</strong>
      <span>{message}</span>
      {onRetry && <Button variant="secondary" size="sm" onClick={onRetry}>Try again</Button>}
    </div>
  );
}

export function EmptyState({ children }) {
  return <div className="state state--empty">{children}</div>;
}

/**
 * Renders the correct UI for an async request:
 * loading -> spinner, failed -> error with retry, otherwise children.
 */
export function AsyncBoundary({ status, error, onRetry, children, loadingLabel }) {
  if (status === AsyncStatus.IDLE || status === AsyncStatus.LOADING) {
    return <Spinner label={loadingLabel} />;
  }
  if (status === AsyncStatus.FAILED) return <ErrorState message={error} onRetry={onRetry} />;
  return children;
}
