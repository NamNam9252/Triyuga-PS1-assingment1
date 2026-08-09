import { useWeatherStore } from '../../store/useWeatherStore';
import { msToKmh, uvLabel, windDirection } from '../../utils/weatherHelpers';

export function CityComparison() {
  const favorites = useWeatherStore((s) => s.favorites);
  const weatherByCity = useWeatherStore((s) => s.weatherByCity);

  if (favorites.length < 2) {
    return (
      <div className="compare-empty card">
        <p>Save at least 2 cities to compare them side by side.</p>
      </div>
    );
  }

  const rows = [
    { key: 'temp', label: 'Temperature', fn: (id: string) => {
      const t = weatherByCity[id]?.current?.temp;
      return t != null ? `${Math.round(t)}°C` : '—';
    }},
    { key: 'feels', label: 'Feels Like', fn: (id: string) => {
      const f = weatherByCity[id]?.current?.feelsLike;
      return f != null ? `${Math.round(f)}°C` : '—';
    }},
    { key: 'humidity', label: 'Humidity', fn: (id: string) => {
      const h = weatherByCity[id]?.current?.humidity;
      return h != null ? `${h}%` : '—';
    }},
    { key: 'wind', label: 'Wind', fn: (id: string) => {
      const w = weatherByCity[id]?.current;
      return w ? `${msToKmh(w.windSpeed)} km/h ${windDirection(w.windDeg)}` : '—';
    }},
    { key: 'uv', label: 'UV Index', fn: (id: string) => {
      const uv = weatherByCity[id]?.current?.uvIndex;
      return uv != null ? `${uv.toFixed(1)} · ${uvLabel(uv)}` : '—';
    }},
    { key: 'aqi', label: 'Air Quality', fn: (id: string) => weatherByCity[id]?.airQuality?.label ?? '—' },
    { key: 'vis', label: 'Visibility', fn: (id: string) => {
      const v = weatherByCity[id]?.current?.visibility;
      return v ? `${(v / 1000).toFixed(1)} km` : '—';
    }},
    { key: 'rain', label: 'Rain Today', fn: (id: string) => {
      const pop = weatherByCity[id]?.daily?.[0]?.pop;
      return pop != null ? `${Math.round(pop * 100)}%` : '—';
    }},
  ];

  return (
    <div className="comparison-table-wrap card">
      <table className="comparison-table">
        <thead>
          <tr>
            <th>Metric</th>
            {favorites.map((c) => (
              <th key={c.id}>{c.name}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.key}>
              <td>{row.label}</td>
              {favorites.map((c) => (
                <td key={c.id}>{row.fn(c.id)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
