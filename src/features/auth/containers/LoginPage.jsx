import { useDispatch, useSelector } from 'react-redux';
import { Navigate, useLocation } from 'react-router-dom';
import { LoginForm } from '../components/LoginForm';
import { login, selectIsAuthenticated, selectLoginRequest } from '../model/authSlice';
import { AsyncStatus } from '../../../shared/model/asyncState';

/** Container: connects LoginForm to the store and routing. */
export default function LoginPage() {
  const dispatch = useDispatch();
  const location = useLocation();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const { status, error } = useSelector(selectLoginRequest);

  if (isAuthenticated) return <Navigate to={location.state?.from ?? '/'} replace />;

  return (
    <div className="login">
      <div className="login__panel">
        <div className="brand brand--large">Adapt<span>Learn</span></div>
        <p className="muted">Researcher console for the adaptive mobile learning system</p>
        <LoginForm
          onSubmit={(c) => dispatch(login(c))}
          loading={status === AsyncStatus.LOADING}
          error={status === AsyncStatus.FAILED ? error : null}
        />
      </div>
    </div>
  );
}
