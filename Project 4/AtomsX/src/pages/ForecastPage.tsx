import { useWeatherStore } from '../store/useWeatherStore';
import { ForecastCharts } from '../components/forecast/ForecastCharts';
import { Loader2 } from 'lucide-react';

export function ForecastPage() {
  const weather = useWeatherStore((s) => s.getActiveWeather());
  const loading = useWeatherStore((s) => s.loading);

  if (loading && !weather) {
    return (
      <div className="page-loading">
        <Loader2 size={32} className="spin" />
      </div>
    );
  }

  if (!weather) {
    return <div className="page-empty card"><p>Select a city to view forecasts.</p></div>;
  }

  return (
    <div className="forecast-page">
      <h2>Forecast — {weather.current.cityName}</h2>
      <ForecastCharts weather={weather} />
    </div>
  );
}
