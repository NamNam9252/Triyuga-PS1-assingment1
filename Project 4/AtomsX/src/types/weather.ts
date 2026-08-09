export interface Coordinates {
  lat: number;
  lon: number;
}

export interface SavedCity {
  id: string;
  name: string;
  country: string;
  lat: number;
  lon: number;
}

export interface CurrentWeather {
  temp: number;
  feelsLike: number;
  humidity: number;
  pressure: number;
  visibility: number;
  windSpeed: number;
  windDeg: number;
  uvIndex: number;
  clouds: number;
  description: string;
  icon: string;
  sunrise: number;
  sunset: number;
  cityName: string;
  country: string;
  dt: number;
  timezone: number;
}

export interface HourlyForecast {
  dt: number;
  temp: number;
  humidity: number;
  windSpeed: number;
  windDeg: number;
  pop: number;
  description: string;
  icon: string;
}

export interface DailyForecast {
  dt: number;
  tempMin: number;
  tempMax: number;
  humidity: number;
  windSpeed: number;
  windDeg: number;
  pop: number;
  description: string;
  icon: string;
}

export interface AirQuality {
  aqi: number;
  label: string;
  pm25: number;
  pm10: number;
}

export interface WeatherBundle {
  current: CurrentWeather;
  hourly: HourlyForecast[];
  daily: DailyForecast[];
  airQuality: AirQuality | null;
  coords: Coordinates;
  fetchedAt: number;
}

export type AlertMetric = 'rain' | 'temperature' | 'wind' | 'uv';

export type AlertOperator = 'above' | 'below';

export interface WeatherAlert {
  id: string;
  name: string;
  metric: AlertMetric;
  operator: AlertOperator;
  threshold: number;
  enabled: boolean;
  createdAt: number;
}

export interface AlertHistoryEntry {
  id: string;
  alertId: string;
  alertName: string;
  message: string;
  firedAt: number;
}

export type WeatherCondition =
  | 'clear'
  | 'clouds'
  | 'rain'
  | 'drizzle'
  | 'thunderstorm'
  | 'snow'
  | 'mist'
  | 'unknown';

export type TimeOfDay = 'dawn' | 'day' | 'dusk' | 'night';

export interface ThemeConfig {
  condition: WeatherCondition;
  timeOfDay: TimeOfDay;
  gradient: string;
  accent: string;
  glass: string;
  glassStrong: string;
  border: string;
  text: string;
  textMuted: string;
  overlay: string;
  shadow: string;
}
