import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { SavedCity, WeatherBundle } from '../types/weather';
import {
  fetchWeatherByCoords,
  fetchWeatherByCity,
  cacheWeather,
  getCachedWeather,
} from '../services/weatherApi';

interface WeatherState {
  activeCityId: string | null;
  favorites: SavedCity[];
  weatherByCity: Record<string, WeatherBundle>;
  loading: boolean;
  error: string | null;
  isOffline: boolean;

  setActiveCity: (id: string) => void;
  addFavorite: (city: Omit<SavedCity, 'id'>) => void;
  removeFavorite: (id: string) => void;
  reorderFavorites: (fromIndex: number, toIndex: number) => void;
  loadWeatherForCity: (city: SavedCity) => Promise<void>;
  loadWeatherByCoords: (
    lat: number,
    lon: number,
    name?: string,
    country?: string,
    options?: { saveToFavorites?: boolean },
  ) => Promise<void>;
  loadAllFavorites: () => Promise<void>;
  setOffline: (offline: boolean) => void;
  getActiveWeather: () => WeatherBundle | null;
}

function cityKey(city: SavedCity | { lat: number; lon: number }): string {
  return `${city.lat.toFixed(2)},${city.lon.toFixed(2)}`;
}

export const useWeatherStore = create<WeatherState>()(
  persist(
    (set, get) => ({
      activeCityId: null,
      favorites: [],
      weatherByCity: {},
      loading: false,
      error: null,
      isOffline: !navigator.onLine,

      setActiveCity: (id) => set({ activeCityId: id }),

      addFavorite: (city) => {
        const { favorites } = get();
        const id = cityKey(city);
        const existing = favorites.find((f) => f.id === id);
        if (existing) {
          set({ activeCityId: id });
          get().loadWeatherForCity(existing);
          return;
        }
        if (favorites.length >= 5) return;
        const newCity: SavedCity = { ...city, id };
        set({ favorites: [...favorites, newCity], activeCityId: id });
        get().loadWeatherForCity(newCity);
      },

      removeFavorite: (id) => {
        const { favorites, activeCityId } = get();
        const next = favorites.filter((f) => f.id !== id);
        set({
          favorites: next,
          activeCityId: activeCityId === id ? (next[0]?.id ?? null) : activeCityId,
        });
      },

      reorderFavorites: (fromIndex, toIndex) => {
        const { favorites } = get();
        const next = [...favorites];
        const [moved] = next.splice(fromIndex, 1);
        next.splice(toIndex, 0, moved);
        set({ favorites: next });
      },

      loadWeatherForCity: async (city) => {
        const key = city.id;
        set({ loading: true, error: null });
        try {
          const data = await fetchWeatherByCity(city);
          cacheWeather(key, data);
          set((s) => ({
            weatherByCity: { ...s.weatherByCity, [key]: data },
            loading: false,
          }));
        } catch (err) {
          const cached = getCachedWeather(key);
          if (cached) {
            set((s) => ({
              weatherByCity: { ...s.weatherByCity, [key]: cached },
              loading: false,
              isOffline: true,
            }));
          } else {
            set({
              loading: false,
              error: err instanceof Error ? err.message : 'Failed to load weather',
            });
          }
        }
      },

      loadWeatherByCoords: async (lat, lon, name, country, options) => {
        const id = cityKey({ lat, lon });
        set({ loading: true, error: null, activeCityId: id });
        try {
          const data = await fetchWeatherByCoords(lat, lon, name, country);
          cacheWeather(id, data);
          const city: SavedCity = {
            id,
            name: data.current.cityName,
            country: data.current.country,
            lat,
            lon,
          };
          const { favorites } = get();
          const exists = favorites.some((f) => f.id === id);
          set((s) => ({
            weatherByCity: { ...s.weatherByCity, [id]: data },
            favorites:
              options?.saveToFavorites === false || exists ? favorites : [city, ...favorites].slice(0, 5),
            loading: false,
          }));
        } catch (err) {
          const cached = getCachedWeather(id);
          if (cached) {
            set((s) => ({
              weatherByCity: { ...s.weatherByCity, [id]: cached },
              loading: false,
              isOffline: true,
            }));
          } else {
            set({
              loading: false,
              error: err instanceof Error ? err.message : 'Failed to load weather',
            });
          }
        }
      },

      loadAllFavorites: async () => {
        const { favorites } = get();
        await Promise.all(favorites.map((c) => get().loadWeatherForCity(c)));
      },

      setOffline: (offline) => set({ isOffline: offline }),

      getActiveWeather: () => {
        const { activeCityId, weatherByCity } = get();
        if (!activeCityId) return null;
        return weatherByCity[activeCityId] ?? null;
      },
    }),
    {
      name: 'atmosx-weather-store',
      partialize: (s) => ({
        favorites: s.favorites,
        activeCityId: s.activeCityId,
      }),
    },
  ),
);
