import { useState } from 'react';
import { Button } from '../../../shared/ui';

/** Presentational: owns only its input state, reports submit to the container. */
export function LoginForm({ onSubmit, loading, error }) {
  const [email, setEmail] = useState('researcher@aitu.edu.kz');
  const [password, setPassword] = useState('demo123');

  const submit = (e) => {
    e.preventDefault();
    onSubmit({ email, password });
  };

  return (
    <form className="form" onSubmit={submit}>
      <label>Email
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      </label>
      <label>Password
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
      </label>
      {error && <p className="form__error" role="alert">{error}</p>}
      <Button type="submit" disabled={loading}>{loading ? 'Signing in…' : 'Sign in'}</Button>
      <p className="muted small">Demo account: researcher@aitu.edu.kz / demo123</p>
    </form>
  );
}
