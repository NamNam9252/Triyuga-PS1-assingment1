import { NavLink, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  TrendingUp,
  Map,
  GitCompare,
  Bell,
  WifiOff,
} from 'lucide-react';
import { Sidebar } from './Sidebar';
import { CitySearch } from '../cities/CitySearch';
import { useWeatherTheme } from '../../hooks/useWeatherTheme';
import { useWeatherStore } from '../../store/useWeatherStore';

const NAV = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/forecast', icon: TrendingUp, label: 'Forecast' },
  { to: '/map', icon: Map, label: 'Map' },
  { to: '/compare', icon: GitCompare, label: 'Compare' },
  { to: '/alerts', icon: Bell, label: 'Alerts' },
];

export function Layout() {
  useWeatherTheme();
  const isOffline = useWeatherStore((s) => s.isOffline);
  const loading = useWeatherStore((s) => s.loading);
  const error = useWeatherStore((s) => s.error);

  return (
    <div className="app-layout">
      <div className="bg-layer" aria-hidden />
      <header className="app-header">
        <div className="header-brand">
          <span className="logo">AtmosX</span>
          <span className="tagline">Weather Intelligence</span>
        </div>
        <CitySearch />
        <nav className="main-nav" aria-label="Main navigation">
          {NAV.map(({ to, icon: Icon, label }) => (
            <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Icon size={18} aria-hidden />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </header>

      {isOffline && (
        <div className="offline-banner" role="status">
          <WifiOff size={16} aria-hidden />
          Offline mode — showing cached data
        </div>
      )}

      {error && (
        <div className="error-banner" role="alert">
          {error}
        </div>
      )}

      <div className="app-body">
        <Sidebar />
        <main className="main-content" aria-busy={loading}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
