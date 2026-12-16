import { Button } from '../../../shared/ui';

export function SettingsForm({ settings, onTheme, onToggleNotifications, onToggleErrors, onReset }) {
  return (
    <div className="form form--wide">
      <label>Theme
        <select value={settings.theme} onChange={(e) => onTheme(e.target.value)}>
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </select>
      </label>
      <label className="check">
        <input type="checkbox" checked={settings.notificationsEnabled} onChange={onToggleNotifications} />
        Show in-app notifications for events from other modules
      </label>
      <label className="check">
        <input type="checkbox" checked={settings.simulateApiErrors} onChange={onToggleErrors} />
        Simulate API errors (demonstrates error states and retry)
      </label>
      <div><Button variant="secondary" onClick={onReset}>Reset to defaults</Button></div>
    </div>
  );
}
