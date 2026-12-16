import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { selectUnreadCount } from '../model/notificationsSlice';

/** Small header widget; re-renders only when the unread count changes. */
export function NotificationBell() {
  const unread = useSelector(selectUnreadCount);
  return (
    <Link to="/notifications" className="bell" aria-label={`${unread} unread notifications`}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.7 21a2 2 0 0 1-3.4 0" />
      </svg>
      {unread > 0 && <span className="bell__count">{unread}</span>}
    </Link>
  );
}
