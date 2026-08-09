import { useWeatherStore } from '../store/useWeatherStore';
import { WeatherHero } from '../components/dashboard/WeatherHero';
import { MetricsGrid } from '../components/dashboard/MetricsGrid';
import { AIBrief } from '../components/dashboard/AIBrief';
import { Loader2 } from 'lucide-react';

export function DashboardPage() {
  const weather = useWeatherStore((s) => s.getActiveWeather());
  const loading = useWeatherStore((s) => s.loading);

  if (loading && !weather) {
    return (
      <div className="page-loading">
        <Loader2 size={32} className="spin" />
        <p>Loading weather data...</p>
      </div>
    );
  }

  if (!weather) {
    return (
      <div className="page-empty card">
        <h2>Welcome to AtmosX</h2>
        <p>Allow location access or search for a city to get started.</p>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <WeatherHero weather={weather} />
      <AIBrief weather={weather} />
      <MetricsGrid weather={weather} />
    </div>
  );
}
