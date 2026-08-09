import { Trash2 } from 'lucide-react';
import { useAlertStore } from '../../store/useAlertStore';
import { formatDistanceToNow } from 'date-fns';

export function AlertHistory() {
  const { history, clearHistory } = useAlertStore();

  if (history.length === 0) {
    return (
      <div className="alert-history-empty card">
        <p className="section-kicker">Activity</p>
        <h3>No alert activity yet</h3>
        <p>Fires will show up here once a rule crosses its threshold.</p>
      </div>
    );
  }

  return (
    <div className="alert-history card">
      <div className="alert-history-header">
        <div>
          <p className="section-kicker">Activity</p>
          <h3>Alert history</h3>
        </div>
        <button type="button" className="btn-ghost" onClick={clearHistory}>
          <Trash2 size={14} /> Clear
        </button>
      </div>
      <ul className="history-list">
        {history.map((h) => (
          <li key={h.id}>
            <div className="history-item">
              <strong>{h.alertName}</strong>
              <span className="history-time">{formatDistanceToNow(h.firedAt, { addSuffix: true })}</span>
            </div>
            <p>{h.message}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
