import { Suspense, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { NavLink, Outlet, Link } from 'react-router-dom';
import { logout, selectCurrentUser } from '../../features/auth';
import { NotificationBell, fetchNotifications } from '../../features/notifications';
import { Button, Spinner } from '../../shared/ui';

const NAV = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/learners', label: 'Learners' },
  { to: '/attempts', label: 'Attempt log' },
  { to: '/content', label: 'Content blocks' },
  { to: '/adaptation', label: 'Adaptation rules' },
  { to: '/notifications', label: 'Notifications' },
  { to: '/settings', label: 'Settings' },
];

/** App shell: composes widgets from several features (allowed only in the app layer). */
export function AppLayout() {
  const dispatch = useDispatch();
  const user = useSelector(selectCurrentUser);

  // Load server alerts once so the bell shows a count on any page.
  useEffect(() => { dispatch(fetchNotifications()); }, [dispatch]);

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">Adapt<span>Learn</span></div>
        <nav>
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => `nav-link ${isActive ? 'nav-link--active' : ''}`}>
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar__foot muted small">Master's thesis prototype · AITU</div>
      </aside>
      <div className="main">
        <header className="topbar">
          <span className="muted">Researcher console · adaptive mobile learning</span>
          <div className="row">
            <NotificationBell />
            <Link to="/profile" className="user-chip">{user?.fullName ?? 'Profile'}</Link>
            <Button variant="ghost" size="sm" onClick={() => dispatch(logout())}>Log out</Button>
          </div>
        </header>
        <main className="content">
          {/* The shell stays on the screen while the chunk of a page is loading. */}
          <Suspense fallback={<Spinner />}><Outlet /></Suspense>
        </main>
      </div>
    </div>
  );
}
