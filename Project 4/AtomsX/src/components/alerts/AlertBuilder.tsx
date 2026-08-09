import { useState } from 'react';
import { Bell, Plus, Trash2 } from 'lucide-react';
import { useAlertStore, requestNotificationPermission } from '../../store/useAlertStore';
import type { AlertMetric, AlertOperator } from '../../types/weather';

const METRICS: { value: AlertMetric; label: string; unit: string }[] = [
  { value: 'rain', label: 'Rain Probability', unit: '%' },
  { value: 'temperature', label: 'Temperature', unit: '°C' },
  { value: 'wind', label: 'Wind Speed', unit: ' km/h' },
  { value: 'uv', label: 'UV Index', unit: '' },
];

export function AlertBuilder() {
  const { alerts, addAlert, removeAlert, toggleAlert, notificationsEnabled, setNotificationsEnabled } =
    useAlertStore();
  const [name, setName] = useState('');
  const [metric, setMetric] = useState<AlertMetric>('rain');
  const [operator, setOperator] = useState<AlertOperator>('above');
  const [threshold, setThreshold] = useState(70);

  const enableNotifications = async () => {
    const granted = await requestNotificationPermission();
    setNotificationsEnabled(granted);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addAlert({ name: name.trim(), metric, operator, threshold, enabled: true });
    setName('');
  };

  return (
    <div className="alert-builder">
      <div className="alert-notif-banner card">
        <Bell size={20} aria-hidden />
        <div>
          <strong>Browser notifications</strong>
          <p>
            {notificationsEnabled
              ? 'Enabled. Severe weather alerts can appear even when you are away from this tab.'
              : 'Enable browser notifications if you want rules to surface instantly.'}
          </p>
        </div>
        {!notificationsEnabled && (
          <button type="button" className="btn-primary" onClick={enableNotifications}>
            Enable
          </button>
        )}
      </div>

      <form className="alert-form card" onSubmit={handleSubmit}>
        <div className="card-header-row">
          <div>
            <p className="section-kicker">Rule builder</p>
            <h3>Create an alert</h3>
          </div>
          <span className="card-note">Saved locally</span>
        </div>
        <div className="form-row">
          <label htmlFor="alert-name">Alert Name</label>
          <input
            id="alert-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Heavy rain warning"
            required
          />
        </div>
        <div className="form-row-group">
          <div className="form-row">
            <label htmlFor="alert-metric">Metric</label>
            <select id="alert-metric" value={metric} onChange={(e) => setMetric(e.target.value as AlertMetric)}>
              {METRICS.map((m) => (
                <option key={m.value} value={m.value}>{m.label}</option>
              ))}
            </select>
          </div>
          <div className="form-row">
            <label htmlFor="alert-op">Condition</label>
            <select id="alert-op" value={operator} onChange={(e) => setOperator(e.target.value as AlertOperator)}>
              <option value="above">Above</option>
              <option value="below">Below</option>
            </select>
          </div>
          <div className="form-row">
            <label htmlFor="alert-threshold">Threshold</label>
            <input
              id="alert-threshold"
              type="number"
              value={threshold}
              onChange={(e) => setThreshold(Number(e.target.value))}
            />
          </div>
        </div>
        <button type="submit" className="btn-primary">
          <Plus size={16} /> Add Alert
        </button>
      </form>

      {alerts.length > 0 && (
        <ul className="alert-list">
          {alerts.map((a) => {
            const m = METRICS.find((x) => x.value === a.metric);
            return (
              <li key={a.id} className="alert-item card">
                <div className="alert-item-info">
                  <strong>{a.name}</strong>
                  <span>
                    {m?.label} {a.operator} {a.threshold}{m?.unit}
                  </span>
                </div>
                <div className="alert-item-actions">
                  <label className="toggle">
                    <input type="checkbox" checked={a.enabled} onChange={() => toggleAlert(a.id)} />
                    <span>{a.enabled ? 'On' : 'Off'}</span>
                  </label>
                  <button type="button" className="icon-btn" onClick={() => removeAlert(a.id)} aria-label="Delete alert">
                    <Trash2 size={14} />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
