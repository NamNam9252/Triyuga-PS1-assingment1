import { useAlertStore } from '../store/useAlertStore';
import { AlertBuilder } from '../components/alerts/AlertBuilder';
import { AlertHistory } from '../components/alerts/AlertHistory';

export function AlertsPage() {
  const { alerts, history, hasHydrated } = useAlertStore();

  return (
    <div className="alerts-page">
      <section className="alerts-hero card">
        <div className="alerts-hero-copy">
          <p className="section-kicker">Watchlist</p>
          <h2>Weather alerts that stay with you</h2>
          <p>
            Build rules for rain, temperature, wind, and UV, then keep them saved in this browser.
          </p>
        </div>
        <div className="alerts-hero-stats" aria-label="Alert summary">
          <div className="stat-chip">
            <span className="stat-value">{alerts.length}</span>
            <span className="stat-label">Rules</span>
          </div>
          <div className="stat-chip">
            <span className="stat-value">{alerts.filter((alert) => alert.enabled).length}</span>
            <span className="stat-label">Active</span>
          </div>
          <div className="stat-chip">
            <span className="stat-value">{history.length}</span>
            <span className="stat-label">Fires logged</span>
          </div>
        </div>
      </section>

      {!hasHydrated ? (
        <div className="alert-hydration card">
          <p>Restoring your alerts…</p>
        </div>
      ) : (
        <div className="alerts-grid">
          <AlertBuilder />
          <AlertHistory />
        </div>
      )}
    </div>
  );
}
