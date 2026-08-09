import type {
  WeatherBundle,
  CurrentWeather,
  HourlyForecast,
  DailyForecast,
  AirQuality,
  Coordinates,
  SavedCity,
} from '../types/weather';

const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY;
const BASE = 'https://api.openweathermap.org';

function requireKey(): string {
  if (!API_KEY || API_KEY === 'your_openweather_api_key_here') {
    throw new Error(
      'OpenWeatherMap API key missing. Add VITE_OPENWEATHER_API_KEY to your .env file.',
    );
  }
  return API_KEY;
}

const AQI_LABELS: Record<number, string> = {
  1: 'Good',
  2: 'Fair',
  3: 'Moderate',
  4: 'Poor',
  5: 'Very Poor',
};

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Weather API error (${res.status}): ${text}`);
  }
  return res.json() as Promise<T>;
}

interface OneCallResponse {
  lat: number;
  lon: number;
  timezone: number;
  current: {
    dt: number;
    sunrise: number;
    sunset: number;
    temp: number;
    feels_like: number;
    humidity: number;
    pressure: number;
    visibility: number;
    wind_speed: number;
    wind_deg: number;
    uvi: number;
    clouds: number;
    weather: { description: string; icon: string; main: string }[];
  };
  hourly: {
    dt: number;
    temp: number;
    humidity: number;
    wind_speed: number;
    wind_deg: number;
    pop: number;
    weather: { description: string; icon: string }[];
  }[];
  daily: {
    dt: number;
    temp: { min: number; max: number };
    humidity: number;
    wind_speed: number;
    wind_deg: number;
    pop: number;
    weather: { description: string; icon: string }[];
  }[];
}

interface GeocodeResult {
  name: string;
  country: string;
  lat: number;
  lon: number;
  state?: string;
}

interface AirPollutionResponse {
  list: {
    main: { aqi: number };
    components: { pm2_5: number; pm10: number };
  }[];
}

interface ReverseGeocodeResult {
  name: string;
  country: string;
  state?: string;
}

export async function searchCities(query: string): Promise<
  { name: string; country: string; lat: number; lon: number; label: string }[]
> {
  try {
    const key = requireKey();
    const data = await fetchJson<GeocodeResult[]>(
      `${BASE}/geo/1.0/direct?q=${encodeURIComponent(query)}&limit=5&appid=${key}`,
    );
    return data.map((c) => ({
      name: c.name,
      country: c.country,
      lat: c.lat,
      lon: c.lon,
      label: [c.name, c.state, c.country].filter(Boolean).join(', '),
    }));
  } catch (err) {
    console.warn('OpenWeather geocode failed, falling back to Open-Meteo:', err);
    try {
      interface OpenMeteoGeocodeResponse {
        results?: {
          name: string;
          country: string;
          country_code?: string;
          latitude: number;
          longitude: number;
          admin1?: string;
        }[];
      }
      const data = await fetchJson<OpenMeteoGeocodeResponse>(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5&language=en&format=json`
      );
      if (!data.results) return [];
      return data.results.map((c) => ({
        name: c.name,
        country: c.country_code || c.country,
        lat: c.latitude,
        lon: c.longitude,
        label: [c.name, c.admin1, c.country].filter(Boolean).join(', '),
      }));
    } catch (fallbackErr) {
      console.error('Open-Meteo geocode also failed:', fallbackErr);
      throw err;
    }
  }
}

export async function reverseGeocode(lat: number, lon: number): Promise<{ name: string; country: string }> {
  try {
    const key = requireKey();
    const data = await fetchJson<ReverseGeocodeResult[]>(
      `${BASE}/geo/1.0/reverse?lat=${lat}&lon=${lon}&limit=1&appid=${key}`,
    );
    if (!data.length) return { name: 'Unknown', country: '' };
    return { name: data[0].name, country: data[0].country };
  } catch (err) {
    console.warn('OpenWeather reverse geocode failed, falling back to Nominatim:', err);
    try {
      interface NominatimResponse {
        address?: {
          city?: string;
          town?: string;
          village?: string;
          suburb?: string;
          country?: string;
          country_code?: string;
        };
      }
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`,
        { headers: { 'User-Agent': 'AtmosX-Weather-App' } }
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json() as NominatimResponse;
      const name = data.address?.city || data.address?.town || data.address?.village || data.address?.suburb || 'Unknown';
      const country = data.address?.country_code?.toUpperCase() || data.address?.country || '';
      return { name, country };
    } catch (fallbackErr) {
      console.error('Nominatim reverse geocode also failed:', fallbackErr);
      return { name: 'Unknown', country: '' };
    }
  }
}

async function fetchAirQuality(lat: number, lon: number): Promise<AirQuality | null> {
  try {
    const key = requireKey();
    const data = await fetchJson<AirPollutionResponse>(
      `${BASE}/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${key}`,
    );
    const entry = data.list[0];
    if (!entry) return null;
    return {
      aqi: entry.main.aqi,
      label: AQI_LABELS[entry.main.aqi] ?? 'Unknown',
      pm25: entry.components.pm2_5,
      pm10: entry.components.pm10,
    };
  } catch {
    return null;
  }
}

function mapCurrent(data: OneCallResponse, cityName: string, country: string): CurrentWeather {
  const w = data.current.weather[0];
  return {
    temp: data.current.temp,
    feelsLike: data.current.feels_like,
    humidity: data.current.humidity,
    pressure: data.current.pressure,
    visibility: data.current.visibility,
    windSpeed: data.current.wind_speed,
    windDeg: data.current.wind_deg,
    uvIndex: data.current.uvi,
    clouds: data.current.clouds,
    description: w?.description ?? '',
    icon: w?.icon ?? '01d',
    sunrise: data.current.sunrise,
    sunset: data.current.sunset,
    cityName,
    country,
    dt: data.current.dt,
    timezone: data.timezone,
  };
}

function mapHourly(data: OneCallResponse): HourlyForecast[] {
  return data.hourly.slice(0, 24).map((h) => ({
    dt: h.dt,
    temp: h.temp,
    humidity: h.humidity,
    windSpeed: h.wind_speed,
    windDeg: h.wind_deg,
    pop: h.pop,
    description: h.weather[0]?.description ?? '',
    icon: h.weather[0]?.icon ?? '01d',
  }));
}

function mapDaily(data: OneCallResponse): DailyForecast[] {
  return data.daily.slice(0, 7).map((d) => ({
    dt: d.dt,
    tempMin: d.temp.min,
    tempMax: d.temp.max,
    humidity: d.humidity,
    windSpeed: d.wind_speed,
    windDeg: d.wind_deg,
    pop: d.pop,
    description: d.weather[0]?.description ?? '',
    icon: d.weather[0]?.icon ?? '01d',
  }));
}

export async function fetchWeatherByCoords(
  lat: number,
  lon: number,
  cityName?: string,
  country?: string,
): Promise<WeatherBundle> {
  try {
    const key = requireKey();
    try {
      const data = await fetchJson<OneCallResponse>(
        `${BASE}/data/3.0/onecall?lat=${lat}&lon=${lon}&units=metric&exclude=minutely,alerts&appid=${key}`,
      );
      return buildBundleFromOneCall(data, lat, lon, cityName, country);
    } catch {
      return await fetchWeatherFreeTier(lat, lon, cityName, country);
    }
  } catch (err) {
    console.warn('OpenWeatherMap weather fetch failed, trying Open-Meteo fallback:', err);
    return fetchWeatherFromOpenMeteo(lat, lon, cityName, country);
  }
}

async function buildBundleFromOneCall(
  data: OneCallResponse,
  lat: number,
  lon: number,
  cityName?: string,
  country?: string,
): Promise<WeatherBundle> {
  let name = cityName;
  let ctry = country ?? '';
  if (!name) {
    const geo = await reverseGeocode(lat, lon);
    name = geo.name;
    ctry = geo.country;
  }

  const airQuality = await fetchAirQuality(lat, lon);

  return {
    current: mapCurrent(data, name!, ctry),
    hourly: mapHourly(data),
    daily: mapDaily(data),
    airQuality,
    coords: { lat: data.lat, lon: data.lon },
    fetchedAt: Date.now(),
  };
}

interface CurrentWeatherResponse {
  name: string;
  sys: { country: string; sunrise: number; sunset: number };
  timezone: number;
  dt: number;
  main: { temp: number; feels_like: number; humidity: number; pressure: number };
  visibility: number;
  wind: { speed: number; deg: number };
  clouds: { all: number };
  weather: { description: string; icon: string }[];
  coord: { lat: number; lon: number };
}

interface ForecastResponse {
  list: {
    dt: number;
    main: { temp: number; humidity: number };
    wind: { speed: number; deg: number };
    pop: number;
    weather: { description: string; icon: string }[];
  }[];
  city: { timezone: number; sunrise: number; sunset: number };
}

async function fetchWeatherFreeTier(
  lat: number,
  lon: number,
  cityName?: string,
  country?: string,
): Promise<WeatherBundle> {
  const key = requireKey();
  const [current, forecast] = await Promise.all([
    fetchJson<CurrentWeatherResponse>(
      `${BASE}/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${key}`,
    ),
    fetchJson<ForecastResponse>(
      `${BASE}/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${key}`,
    ),
  ]);

  const w = current.weather[0];
  const tz = current.timezone;

  const hourly: HourlyForecast[] = forecast.list.slice(0, 8).map((h) => ({
    dt: h.dt,
    temp: h.main.temp,
    humidity: h.main.humidity,
    windSpeed: h.wind.speed,
    windDeg: h.wind.deg,
    pop: h.pop,
    description: h.weather[0]?.description ?? '',
    icon: h.weather[0]?.icon ?? '01d',
  }));

  const dailyMap = new Map<string, DailyForecast>();
  for (const h of forecast.list) {
    const dayKey = new Date((h.dt + tz) * 1000).toISOString().slice(0, 10);
    const existing = dailyMap.get(dayKey);
    if (!existing) {
      dailyMap.set(dayKey, {
        dt: h.dt,
        tempMin: h.main.temp,
        tempMax: h.main.temp,
        humidity: h.main.humidity,
        windSpeed: h.wind.speed,
        windDeg: h.wind.deg,
        pop: h.pop,
        description: h.weather[0]?.description ?? '',
        icon: h.weather[0]?.icon ?? '01d',
      });
    } else {
      existing.tempMin = Math.min(existing.tempMin, h.main.temp);
      existing.tempMax = Math.max(existing.tempMax, h.main.temp);
      existing.pop = Math.max(existing.pop, h.pop);
    }
  }

  const airQuality = await fetchAirQuality(lat, lon);

  return {
    current: {
      temp: current.main.temp,
      feelsLike: current.main.feels_like,
      humidity: current.main.humidity,
      pressure: current.main.pressure,
      visibility: current.visibility,
      windSpeed: current.wind.speed,
      windDeg: current.wind.deg,
      uvIndex: 0,
      clouds: current.clouds.all,
      description: w?.description ?? '',
      icon: w?.icon ?? '01d',
      sunrise: current.sys.sunrise,
      sunset: current.sys.sunset,
      cityName: cityName ?? current.name,
      country: country ?? current.sys.country,
      dt: current.dt,
      timezone: tz,
    },
    hourly,
    daily: Array.from(dailyMap.values()).slice(0, 7),
    airQuality,
    coords: { lat: current.coord.lat, lon: current.coord.lon },
    fetchedAt: Date.now(),
  };
}

function mapWmoCode(code: number): { description: string; icon: string } {
  if (code === 0) return { description: 'Clear sky', icon: '01d' };
  if (code === 1) return { description: 'Mainly clear', icon: '02d' };
  if (code === 2) return { description: 'Partly cloudy', icon: '03d' };
  if (code === 3) return { description: 'Overcast', icon: '04d' };
  if (code === 45 || code === 48) return { description: 'Foggy', icon: '50d' };
  if (code === 51 || code === 53 || code === 55 || code === 56 || code === 57) {
    return { description: 'Drizzle', icon: '09d' };
  }
  if (
    code === 61 ||
    code === 63 ||
    code === 65 ||
    code === 66 ||
    code === 67 ||
    code === 80 ||
    code === 81 ||
    code === 82
  ) {
    return { description: 'Rain', icon: '10d' };
  }
  if (
    code === 71 ||
    code === 73 ||
    code === 75 ||
    code === 77 ||
    code === 85 ||
    code === 86
  ) {
    return { description: 'Snow', icon: '13d' };
  }
  if (code === 95 || code === 96 || code === 99) {
    return { description: 'Thunderstorm', icon: '11d' };
  }
  return { description: 'Clear', icon: '01d' };
}

interface OpenMeteoWeatherResponse {
  latitude: number;
  longitude: number;
  utc_offset_seconds: number;
  current: {
    time: string;
    temperature_2m: number;
    relative_humidity_2m: number;
    apparent_temperature: number;
    precipitation: number;
    weather_code: number;
    cloud_cover: number;
    pressure_msl: number;
    wind_speed_10m: number;
    wind_direction_10m: number;
    visibility: number;
  };
  hourly: {
    time: string[];
    temperature_2m: number[];
    relative_humidity_2m: number[];
    wind_speed_10m: number[];
    wind_direction_10m: number[];
    precipitation_probability: number[];
    weather_code: number[];
  };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    sunrise: string[];
    sunset: string[];
    precipitation_probability_max: number[];
    uv_index_max?: number[];
  };
}

async function fetchWeatherFromOpenMeteo(
  lat: number,
  lon: number,
  cityName?: string,
  country?: string,
): Promise<WeatherBundle> {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m,visibility&hourly=temperature_2m,relative_humidity_2m,wind_speed_10m,wind_direction_10m,precipitation_probability,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max,uv_index_max&wind_speed_unit=ms&timezone=auto`;

  const data = await fetchJson<OpenMeteoWeatherResponse>(url);
  const tz = data.utc_offset_seconds;
  const currentWmo = mapWmoCode(data.current.weather_code);
  let resolvedCityName = cityName;
  let resolvedCountry = country ?? '';

  if (!resolvedCityName) {
    const geo = await reverseGeocode(lat, lon);
    resolvedCityName = geo.name;
    resolvedCountry = geo.country;
  }

  const hourly: HourlyForecast[] = data.hourly.time.slice(0, 24).map((timeStr, idx) => {
    const wmo = mapWmoCode(data.hourly.weather_code[idx]);
    return {
      dt: Math.floor(new Date(timeStr).getTime() / 1000),
      temp: data.hourly.temperature_2m[idx],
      humidity: data.hourly.relative_humidity_2m[idx],
      windSpeed: data.hourly.wind_speed_10m[idx],
      windDeg: data.hourly.wind_direction_10m[idx],
      pop: (data.hourly.precipitation_probability?.[idx] ?? 0) / 100,
      description: wmo.description,
      icon: wmo.icon,
    };
  });

  const daily: DailyForecast[] = data.daily.time.slice(0, 7).map((timeStr, idx) => {
    const wmo = mapWmoCode(data.daily.weather_code[idx]);
    return {
      dt: Math.floor(new Date(timeStr).getTime() / 1000),
      tempMin: data.daily.temperature_2m_min[idx],
      tempMax: data.daily.temperature_2m_max[idx],
      humidity: 50,
      windSpeed: data.hourly.wind_speed_10m[idx * 24] ?? 0,
      windDeg: data.hourly.wind_direction_10m[idx * 24] ?? 0,
      pop: (data.daily.precipitation_probability_max?.[idx] ?? 0) / 100,
      description: wmo.description,
      icon: wmo.icon,
    };
  });

  return {
    current: {
      temp: data.current.temperature_2m,
      feelsLike: data.current.apparent_temperature,
      humidity: data.current.relative_humidity_2m,
      pressure: data.current.pressure_msl,
      visibility: data.current.visibility,
      windSpeed: data.current.wind_speed_10m,
      windDeg: data.current.wind_direction_10m,
      uvIndex: data.daily.uv_index_max?.[0] ?? 0,
      clouds: data.current.cloud_cover,
      description: currentWmo.description,
      icon: currentWmo.icon,
      sunrise: Math.floor(new Date(data.daily.sunrise[0]).getTime() / 1000),
      sunset: Math.floor(new Date(data.daily.sunset[0]).getTime() / 1000),
      cityName: resolvedCityName ?? 'Unknown City',
      country: resolvedCountry,
      dt: Math.floor(new Date(data.current.time).getTime() / 1000),
      timezone: tz,
    },
    hourly,
    daily,
    airQuality: null,
    coords: { lat, lon },
    fetchedAt: Date.now(),
  };
}

export async function fetchWeatherByCity(city: SavedCity): Promise<WeatherBundle> {
  return fetchWeatherByCoords(city.lat, city.lon, city.name, city.country);
}

export function getMapTileUrl(layer: 'temp_new' | 'precipitation_new' | 'clouds_new' | 'wind_new' | 'pressure_new'): string {
  try {
    const key = requireKey();
    return `https://tile.openweathermap.org/map/${layer}/{z}/{x}/{y}.png?appid=${key}`;
  } catch {
    return 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
  }
}

export function cacheWeather(key: string, data: WeatherBundle): void {
  try {
    localStorage.setItem(`atmosx-weather-${key}`, JSON.stringify(data));
  } catch {
    /* quota exceeded */
  }
}

export function getCachedWeather(key: string): WeatherBundle | null {
  try {
    const raw = localStorage.getItem(`atmosx-weather-${key}`);
    return raw ? (JSON.parse(raw) as WeatherBundle) : null;
  } catch {
    return null;
  }
}

export type { Coordinates };
