import { useEffect } from 'react';
import { useRef } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Layout } from './components/layout/Layout';
import { DashboardPage } from './pages/DashboardPage';
import { ForecastPage } from './pages/ForecastPage';
import { MapPage } from './pages/MapPage';
import { ComparePage } from './pages/ComparePage';
import { AlertsPage } from './pages/AlertsPage';
import { useGeolocation } from './hooks/useGeolocation';
import { useWeatherStore } from './store/useWeatherStore';
import { useAlertStore } from './store/useAlertStore';

const queryClient = new QueryClient();

function AppInitializer() {
  const { lat, lon, loading: geoLoading } = useGeolocation();
  const loadWeatherByCoords = useWeatherStore((s) => s.loadWeatherByCoords);
  const loadAllFavorites = useWeatherStore((s) => s.loadAllFavorites);
  const favorites = useWeatherStore((s) => s.favorites);
  const activeCityId = useWeatherStore((s) => s.activeCityId);
  const setActiveCity = useWeatherStore((s) => s.setActiveCity);
  const loadWeatherForCity = useWeatherStore((s) => s.loadWeatherForCity);
  const setOffline = useWeatherStore((s) => s.setOffline);
  const activeWeather = useWeatherStore((s) =>
    s.activeCityId ? s.weatherByCity[s.activeCityId] ?? null : null,
  );
  const evaluateAlerts = useAlertStore((s) => s.evaluateAlerts);
  const evaluateAllCityAlerts = useAlertStore((s) => s.evaluateAllCityAlerts);
  const currentLocationKey = useRef<string | null>(null);

  useEffect(() => {
    const goOnline = () => setOffline(false);
    const goOffline = () => setOffline(true);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, [setOffline]);

  useEffect(() => {
    if (favorites.length > 0 && !activeCityId) {
      loadAllFavorites();
      const city = activeCityId ? favorites.find((f) => f.id === activeCityId) : null;
      if (city) {
        loadWeatherForCity(city);
      } else {
        setActiveCity(favorites[0].id);
        loadWeatherForCity(favorites[0]);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!geoLoading && lat != null && lon != null) {
      const key = `${lat.toFixed(4)},${lon.toFixed(4)}`;
      if (currentLocationKey.current !== key) {
        currentLocationKey.current = key;
        loadWeatherByCoords(lat, lon, undefined, undefined, { saveToFavorites: false });
      }
    }
  }, [lat, lon, geoLoading, loadWeatherByCoords]);

  // Evaluate alerts when active weather changes
  useEffect(() => {
    if (activeWeather) evaluateAlerts(activeWeather);
  }, [activeWeather?.fetchedAt, evaluateAlerts]);

  // ── 2-minute alert cron ────────────────────────────────────
  // Refreshes weather for ALL saved cities, then evaluates every
  // alert rule against every city's fresh data.
  useEffect(() => {
    const ALERT_INTERVAL_MS = 2 * 60 * 1000; // 2 minutes

    const runAlertCheck = async () => {
      if (favorites.length === 0) return;

      // 1. Refresh weather for all saved cities
      await loadAllFavorites();

      // 2. Evaluate alerts against all cities' weather
      const freshWeather = useWeatherStore.getState().weatherByCity;
      evaluateAllCityAlerts(freshWeather);

      console.log(
        `[AtmosX] Alert cron: checked ${Object.keys(freshWeather).length} cities at ${new Date().toLocaleTimeString()}`,
      );
    };

    const timer = setInterval(runAlertCheck, ALERT_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [favorites, loadAllFavorites, evaluateAllCityAlerts]);

  return null;
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AppInitializer />
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<DashboardPage />} />
            <Route path="forecast" element={<ForecastPage />} />
            <Route path="map" element={<MapPage />} />
            <Route path="compare" element={<ComparePage />} />
            <Route path="alerts" element={<AlertsPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
