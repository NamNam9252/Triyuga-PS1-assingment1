import {
  Thermometer,
  Droplets,
  Wind,
  Sun,
  Eye,
  Gauge,
  Cloud,
} from 'lucide-react';
import type { WeatherBundle } from '../../types/weather';
import { msToKmh, uvLabel, windDirection, aqiColor } from '../../utils/weatherHelpers';

interface MetricsGridProps {
  weather: WeatherBundle;
}

export function MetricsGrid({ weather }: MetricsGridProps) {
  const { current, airQuality } = weather;

  const metrics = [
    {
      icon: Thermometer,
      label: 'Feels Like',
      value: `${Math.round(current.feelsLike)}°C`,
    },
    {
      icon: Droplets,
      label: 'Humidity',
      value: `${current.humidity}%`,
    },
    {
      icon: Wind,
      label: 'Wind',
      value: `${msToKmh(current.windSpeed)} km/h ${windDirection(current.windDeg)}`,
    },
    {
      icon: Sun,
      label: 'UV Index',
      value: `${current.uvIndex.toFixed(1)} · ${uvLabel(current.uvIndex)}`,
    },
    {
      icon: Eye,
      label: 'Visibility',
      value: `${(current.visibility / 1000).toFixed(1)} km`,
    },
    {
      icon: Gauge,
      label: 'Pressure',
      value: `${current.pressure} hPa`,
    },
    {
      icon: Cloud,
      label: 'Cloud Cover',
      value: `${current.clouds}%`,
    },
    ...(airQuality
      ? [{
          icon: Gauge,
          label: 'Air Quality',
          value: airQuality.label,
          color: aqiColor(airQuality.aqi),
        }]
      : []),
  ];

  return (
    <div className="metrics-grid">
      {metrics.map((m) => (
        <div key={m.label} className="metric-card card">
          <m.icon size={20} className="metric-icon" aria-hidden />
          <span className="metric-label">{m.label}</span>
          <span className="metric-value" style={m.color ? { color: m.color } : undefined}>
            {m.value}
          </span>
        </div>
      ))}
    </div>
  );
}
