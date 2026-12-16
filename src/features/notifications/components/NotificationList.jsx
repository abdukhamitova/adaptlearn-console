import { Badge, EmptyState } from '../../../shared/ui';
import { dateTime } from '../../../shared/lib/format';

const TONE = { info: 'info', success: 'good', warning: 'warn', error: 'danger' };

export function NotificationList({ items, onRead }) {
  if (!items.length) return <EmptyState>No notifications yet.</EmptyState>;
  return (
    <ul className="notif-list">
      {items.map((n) => (
        <li key={n.id} className={`notif ${n.read ? '' : 'notif--unread'}`} onClick={() => onRead(n.id)}>
          <Badge tone={TONE[n.type]}>{n.type}</Badge>
          <span className="notif__text">{n.text}</span>
          <span className="muted small">{n.source} · {dateTime(n.createdAt)}</span>
        </li>
      ))}
    </ul>
  );
}
