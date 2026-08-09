import { useEffect, useState, useMemo } from 'react';
import { MapContainer, TileLayer, useMapEvents, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import {
  Thermometer, Wind, CloudRain, Cloud, Gauge, Loader2, X, ChevronUp, ChevronDown,
} from 'lucide-react';
import { getMapTileUrl, fetchWeatherByCoords } from '../../services/weatherApi';
import { useWeatherStore } from '../../store/useWeatherStore';
import type { WeatherBundle } from '../../types/weather';
import { windDirection } from '../../utils/weatherHelpers';

/* ── Marker icon ──────────────────────────────────────────────── */
const defaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

/* ── Layer definitions ────────────────────────────────────────── */
type OverlayLayer = 'temp_new' | 'precipitation_new' | 'clouds_new' | 'wind_new' | 'pressure_new';

interface LayerDef {
  id: OverlayLayer;
  label: string;
  icon: React.ReactNode;
  legend: { label: string; colors: string; min: string; max: string };
}

const LAYERS: LayerDef[] = [
  {
    id: 'temp_new',
    label: 'Temperature',
    icon: <Thermometer size={18} />,
    legend: {
      label: 'Temperature',
      colors: 'linear-gradient(90deg, #821692, #0000ff, #01a2fd, #00ff00, #ffff00, #ff8c00, #ff0000, #880000)',
      min: '-40 °C', max: '50 °C',
    },
  },
  {
    id: 'pressure_new',
    label: 'Pressure',
    icon: <Gauge size={18} />,
    legend: {
      label: 'Pressure',
      colors: 'linear-gradient(90deg, #0000cc, #0066ff, #33ccff, #66ff66, #ffff00, #ff6600, #cc0000)',
      min: '940 hPa', max: '1070 hPa',
    },
  },
  {
    id: 'wind_new',
    label: 'Wind speed',
    icon: <Wind size={18} />,
    legend: {
      label: 'Wind',
      colors: 'linear-gradient(90deg, #ffffff80, #aef1f9, #96f7c8, #f4f148, #f29648, #ec5765, #9b32a8)',
      min: '0 m/s', max: '100 m/s',
    },
  },
  {
    id: 'precipitation_new',
    label: 'Precipitation',
    icon: <CloudRain size={18} />,
    legend: {
      label: 'Precipitation',
      colors: 'linear-gradient(90deg, #f8f8f800, #b8f1ff, #72d4ff, #4a90ff, #0050d4, #6b00d4, #ff00e1)',
      min: '0 mm', max: '200 mm',
    },
  },
  {
    id: 'clouds_new',
    label: 'Clouds',
    icon: <Cloud size={18} />,
    legend: {
      label: 'Clouds',
      colors: 'linear-gradient(90deg, #ffffff00, #ffffffcc, #ffffff)',
      min: '0%', max: '100%',
    },
  },
];

/* ── Sub-components ───────────────────────────────────────────── */

function MapClickHandler({ onClick }: { onClick: (lat: number, lon: number) => void }) {
  useMapEvents({ click(e) { onClick(e.latlng.lat, e.latlng.lng); } });
  return null;
}

/** Recenter map when the active weather city changes */
function MapRecenter({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => { map.setView(center, map.getZoom()); }, [center, map]);
  return null;
}

/* ── Info panel ───────────────────────────────────────────────── */
function InfoPanel({
  weather,
  coords,
  onClose,
  onSetActive,
}: {
  weather: WeatherBundle;
  coords: [number, number];
  onClose: () => void;
  onSetActive: () => void;
}) {
  const [expanded, setExpanded] = useState(true);
  const { current } = weather;
  return (
    <div className="owm-info-panel">
      <button type="button" className="owm-info-close" onClick={onClose} aria-label="Close">
        <X size={16} />
      </button>
      <h3 className="owm-info-city">{current.cityName}</h3>
      <p className="owm-info-coords">{coords[0].toFixed(2)}, {coords[1].toFixed(2)}</p>

      <div className="owm-info-temp-row">
        <span className="owm-info-temp">{Math.round(current.temp)} °C</span>
        <img
          src={`https://openweathermap.org/img/wn/${current.icon}@2x.png`}
          alt={current.description}
          className="owm-info-wicon"
        />
      </div>

      <button
        type="button"
        className="owm-info-toggle"
        onClick={() => setExpanded(!expanded)}
        aria-expanded={expanded}
      >
        {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
      </button>

      {expanded && (
        <table className="owm-info-table">
          <tbody>
            <tr><td>Feels like</td><td>{Math.round(current.feelsLike)} °C</td></tr>
            <tr><td>Wind speed</td><td>{(current.windSpeed).toFixed(1)} m/s</td></tr>
            <tr><td>Wind Direction</td><td>{current.windDeg}° {windDirection(current.windDeg)}</td></tr>
            <tr><td>Humidity</td><td>{current.humidity} %</td></tr>
            <tr><td>Clouds</td><td>{current.clouds} %</td></tr>
            <tr><td>Pressure</td><td>{current.pressure} hPa</td></tr>
            <tr><td>Visibility</td><td>{(current.visibility / 1000).toFixed(1)} km</td></tr>
          </tbody>
        </table>
      )}

      <button type="button" className="owm-info-set-btn" onClick={onSetActive}>
        Set as active city
      </button>
    </div>
  );
}

/* ── Main map component ───────────────────────────────────────── */
export function WeatherMap() {
  const [overlay, setOverlay] = useState<OverlayLayer>('temp_new');
  const [pinWeather, setPinWeather] = useState<WeatherBundle | null>(null);
  const [pinCoords, setPinCoords] = useState<[number, number] | null>(null);
  const [loading, setLoading] = useState(false);
  const loadWeatherByCoords = useWeatherStore((s) => s.loadWeatherByCoords);
  const activeWeather = useWeatherStore((s) => s.getActiveWeather());

  const center: [number, number] = activeWeather
    ? [activeWeather.coords.lat, activeWeather.coords.lon]
    : [20, 0];

  const activeDef = useMemo(() => LAYERS.find((l) => l.id === overlay)!, [overlay]);

  const handleMapClick = async (lat: number, lon: number) => {
    setLoading(true);
    setPinCoords([lat, lon]);
    try {
      const data = await fetchWeatherByCoords(lat, lon);
      setPinWeather(data);
    } catch {
      setPinWeather(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="owm-map-root">
      {/* ── Left layer panel ───────────────────────────────────── */}
      <aside className="owm-layer-panel">
        {LAYERS.map((l) => (
          <button
            key={l.id}
            type="button"
            className={`owm-layer-btn ${overlay === l.id ? 'active' : ''}`}
            onClick={() => setOverlay(l.id)}
            aria-pressed={overlay === l.id}
            title={l.label}
          >
            {l.icon}
            <span>{l.label}</span>
          </button>
        ))}
      </aside>

      {/* ── Map ────────────────────────────────────────────────── */}
      <div className="owm-map-container">
        <MapContainer center={center} zoom={5} className="leaflet-map" scrollWheelZoom zoomControl={false}>
          {/* Dark base tiles */}
          <TileLayer
            attribution='&copy; <a href="https://carto.com/">CARTO</a>'
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          />
          {/* Weather overlay layer */}
          <TileLayer url={getMapTileUrl(overlay)} opacity={0.7} zIndex={100} />
          <MapClickHandler onClick={handleMapClick} />
          <MapRecenter center={center} />
          {pinCoords && (
            <Marker position={pinCoords} icon={defaultIcon}>
              <Popup><span>{pinCoords[0].toFixed(2)}, {pinCoords[1].toFixed(2)}</span></Popup>
            </Marker>
          )}
        </MapContainer>

        {/* ── Loading spinner ──────────────────────────────────── */}
        {loading && (
          <div className="owm-map-loading">
            <Loader2 size={28} className="spin" />
          </div>
        )}

        {/* ── Info panel (right side) ──────────────────────────── */}
        {pinWeather && pinCoords && !loading && (
          <InfoPanel
            weather={pinWeather}
            coords={pinCoords}
            onClose={() => { setPinWeather(null); setPinCoords(null); }}
            onSetActive={() =>
              loadWeatherByCoords(
                pinCoords[0], pinCoords[1],
                pinWeather.current.cityName,
                pinWeather.current.country,
              )
            }
          />
        )}

        {/* ── Legend (bottom-right) ────────────────────────────── */}
        <div className="owm-legend">
          <span className="owm-legend-label">{activeDef.legend.label}</span>
          <span className="owm-legend-min">{activeDef.legend.min}</span>
          <div className="owm-legend-bar" style={{ background: activeDef.legend.colors }} />
          <span className="owm-legend-max">{activeDef.legend.max}</span>
        </div>
      </div>
    </div>
  );
}
