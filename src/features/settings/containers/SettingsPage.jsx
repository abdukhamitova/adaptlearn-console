import { useDispatch, useSelector } from 'react-redux';
import {
  notificationsToggled, selectSettings, settingsReset, simulateApiErrorsToggled, themeChanged,
} from '../model/settingsSlice';
import { SettingsForm } from '../components/SettingsForm';
import { Card, PageHeader } from '../../../shared/ui';

export default function SettingsPage() {
  const dispatch = useDispatch();
  const settings = useSelector(selectSettings);
  return (
    <>
      <PageHeader title="Settings" subtitle="Preferences are stored in this browser" />
      <Card>
        <SettingsForm
          settings={settings}
          onTheme={(t) => dispatch(themeChanged(t))}
          onToggleNotifications={() => dispatch(notificationsToggled())}
          onToggleErrors={() => dispatch(simulateApiErrorsToggled())}
          onReset={() => dispatch(settingsReset())}
        />
      </Card>
    </>
  );
}
