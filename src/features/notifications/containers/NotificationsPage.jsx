import { useDispatch, useSelector } from 'react-redux';
import {
  allNotificationsRead, fetchNotifications, notificationRead, selectNotifications, selectNotificationsRequest,
} from '../model/notificationsSlice';
import { NotificationList } from '../components/NotificationList';
import { useFetchOnMount } from '../../../shared/hooks';
import { AsyncBoundary, Button, Card, PageHeader } from '../../../shared/ui';

export default function NotificationsPage() {
  const dispatch = useDispatch();
  const items = useSelector(selectNotifications);
  const { status, error, reload } = useFetchOnMount(fetchNotifications, selectNotificationsRequest);

  return (
    <>
      <PageHeader title="Notifications" subtitle="Alerts from the analytics server and events from other modules"
        actions={<Button variant="secondary" onClick={() => dispatch(allNotificationsRead())}>Mark all as read</Button>} />
      <Card>
        <AsyncBoundary status={status} error={error} onRetry={reload}>
          <NotificationList items={items} onRead={(id) => dispatch(notificationRead(id))} />
        </AsyncBoundary>
      </Card>
    </>
  );
}
