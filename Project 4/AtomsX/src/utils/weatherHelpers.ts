import type { WeatherCondition, TimeOfDay, ThemeConfig } from '../types/weather';

export function kelvinToCelsius(k: number): number {
  return k;
}

export function msToKmh(ms: number): number {
  return Math.round(ms * 3.6);
}

export function formatTime(unix: number, timezone: number): string {
  const date = new Date((unix + timezone) * 1000);
  return date.toUTCString().slice(17, 22);
}

export function formatDay(unix: number, timezone: number): string {
  const date = new Date((unix + timezone) * 1000);
  return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });
}

export function formatHour(unix: number, timezone: number): string {
  const date = new Date((unix + timezone) * 1000);
  return date.toUTCString().slice(17, 22);
}

/** Returns the city's current local time as a Date using its UTC timezone offset (seconds). */
export function getCityLocalDate(timezoneOffset: number): Date {
  const nowUtcMs = Date.now();
  return new Date(nowUtcMs + timezoneOffset * 1000);
}

/** Formats the city's current local time as HH:MM (24-hour). */
export function getCityLocalTimeString(timezoneOffset: number): string {
  const d = getCityLocalDate(timezoneOffset);
  const h = d.getUTCHours().toString().padStart(2, '0');
  const m = d.getUTCMinutes().toString().padStart(2, '0');
  return `${h}:${m}`;
}

/** Returns a greeting based on the city's local hour. */
export function getGreeting(timezoneOffset: number): string {
  const hour = getCityLocalDate(timezoneOffset).getUTCHours();
  if (hour >= 5 && hour < 12) return 'Good morning';
  if (hour >= 12 && hour < 17) return 'Good afternoon';
  if (hour >= 17 && hour < 21) return 'Good evening';
  return 'Good night';
}

/** Returns the part of day as a label (e.g. "Morning", "Afternoon"). */
export function getPartOfDay(timezoneOffset: number): string {
  const hour = getCityLocalDate(timezoneOffset).getUTCHours();
  if (hour >= 5 && hour < 12) return 'Morning';
  if (hour >= 12 && hour < 17) return 'Afternoon';
  if (hour >= 17 && hour < 21) return 'Evening';
  return 'Night';
}

export function getWeatherCondition(icon: string, description: string): WeatherCondition {
  const d = description.toLowerCase();
  if (d.includes('thunder')) return 'thunderstorm';
  if (d.includes('snow')) return 'snow';
  if (d.includes('rain')) return 'rain';
  if (d.includes('drizzle')) return 'drizzle';
  if (d.includes('cloud')) return 'clouds';
  if (d.includes('mist') || d.includes('fog') || d.includes('haze')) return 'mist';
  if (icon.includes('01') || icon.includes('02')) return 'clear';
  return 'unknown';
}

export function getTimeOfDay(
  unixNow: number,
  sunrise: number,
  sunset: number,
): TimeOfDay {
  const hourBeforeSunrise = sunrise - 3600;
  const hourAfterSunrise = sunrise + 3600;
  const hourBeforeSunset = sunset - 3600;

  if (unixNow >= hourBeforeSunrise && unixNow < hourAfterSunrise) return 'dawn';
  if (unixNow >= hourAfterSunrise && unixNow < hourBeforeSunset) return 'day';
  if (unixNow >= hourBeforeSunset && unixNow < sunset + 3600) return 'dusk';
  return 'night';
}

const THEMES: Record<
  WeatherCondition,
  Record<
    TimeOfDay,
    {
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
  >
> = {
  clear: {
    dawn: {
      gradient: 'linear-gradient(135deg, #ff9a56 0%, #ff6b6b 45%, #c44569 100%)',
      accent: '#ffd93d',
      glass: 'rgba(255, 255, 255, 0.10)',
      glassStrong: 'rgba(15, 23, 42, 0.42)',
      border: 'rgba(255, 255, 255, 0.18)',
      text: '#fff8f1',
      textMuted: 'rgba(255, 248, 241, 0.72)',
      overlay: 'rgba(17, 24, 39, 0.24)',
      shadow: '0 28px 80px rgba(76, 29, 149, 0.22)',
    },
    day: {
      gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
      accent: '#ffe066',
      glass: 'rgba(255, 255, 255, 0.10)',
      glassStrong: 'rgba(15, 23, 42, 0.40)',
      border: 'rgba(255, 255, 255, 0.18)',
      text: '#f8fbff',
      textMuted: 'rgba(248, 251, 255, 0.72)',
      overlay: 'rgba(3, 7, 18, 0.18)',
      shadow: '0 28px 80px rgba(14, 165, 233, 0.20)',
    },
    dusk: {
      gradient: 'linear-gradient(135deg, #fa709a 0%, #fee140 45%, #764ba2 100%)',
      accent: '#ff8c42',
      glass: 'rgba(255, 255, 255, 0.10)',
      glassStrong: 'rgba(15, 23, 42, 0.44)',
      border: 'rgba(255, 255, 255, 0.18)',
      text: '#fff7fb',
      textMuted: 'rgba(255, 247, 251, 0.70)',
      overlay: 'rgba(15, 23, 42, 0.28)',
      shadow: '0 30px 84px rgba(124, 58, 237, 0.22)',
    },
    night: {
      gradient: 'linear-gradient(135deg, #0c1445 0%, #1a1a2e 50%, #16213e 100%)',
      accent: '#a8dadc',
      glass: 'rgba(255, 255, 255, 0.06)',
      glassStrong: 'rgba(15, 23, 42, 0.62)',
      border: 'rgba(148, 163, 184, 0.18)',
      text: '#f1f5f9',
      textMuted: 'rgba(148, 163, 184, 0.86)',
      overlay: 'rgba(2, 6, 23, 0.34)',
      shadow: '0 32px 90px rgba(15, 23, 42, 0.44)',
    },
  },
  clouds: {
    dawn: {
      gradient: 'linear-gradient(135deg, #636fa4 0%, #e8cbc0 100%)',
      accent: '#b8c5d6',
      glass: 'rgba(255, 255, 255, 0.09)',
      glassStrong: 'rgba(15, 23, 42, 0.42)',
      border: 'rgba(255, 255, 255, 0.16)',
      text: '#f8fafc',
      textMuted: 'rgba(241, 245, 249, 0.72)',
      overlay: 'rgba(15, 23, 42, 0.24)',
      shadow: '0 30px 82px rgba(51, 65, 85, 0.24)',
    },
    day: {
      gradient: 'linear-gradient(135deg, #334155 0%, #0f172a 100%)',
      accent: '#94a3b8',
      glass: 'rgba(255, 255, 255, 0.10)',
      glassStrong: 'rgba(15, 23, 42, 0.38)',
      border: 'rgba(255, 255, 255, 0.17)',
      text: '#f8fafc',
      textMuted: 'rgba(241, 245, 249, 0.70)',
      overlay: 'rgba(15, 23, 42, 0.20)',
      shadow: '0 28px 78px rgba(71, 85, 105, 0.22)',
    },
    dusk: {
      gradient: 'linear-gradient(135deg, #4b6cb7 0%, #182848 100%)',
      accent: '#cbd5e1',
      glass: 'rgba(255, 255, 255, 0.08)',
      glassStrong: 'rgba(15, 23, 42, 0.48)',
      border: 'rgba(255, 255, 255, 0.14)',
      text: '#f8fafc',
      textMuted: 'rgba(241, 245, 249, 0.72)',
      overlay: 'rgba(2, 6, 23, 0.28)',
      shadow: '0 30px 84px rgba(30, 64, 175, 0.24)',
    },
    night: {
      gradient: 'linear-gradient(135deg, #141e30 0%, #243b55 100%)',
      accent: '#64748b',
      glass: 'rgba(255, 255, 255, 0.06)',
      glassStrong: 'rgba(15, 23, 42, 0.64)',
      border: 'rgba(148, 163, 184, 0.16)',
      text: '#f8fafc',
      textMuted: 'rgba(148, 163, 184, 0.82)',
      overlay: 'rgba(2, 6, 23, 0.36)',
      shadow: '0 32px 90px rgba(15, 23, 42, 0.42)',
    },
  },
  rain: {
    dawn: {
      gradient: 'linear-gradient(135deg, #373B44 0%, #4286f4 100%)',
      accent: '#60a5fa',
      glass: 'rgba(255, 255, 255, 0.08)',
      glassStrong: 'rgba(15, 23, 42, 0.50)',
      border: 'rgba(148, 163, 184, 0.18)',
      text: '#f8fafc',
      textMuted: 'rgba(226, 232, 240, 0.72)',
      overlay: 'rgba(2, 6, 23, 0.30)',
      shadow: '0 30px 84px rgba(30, 64, 175, 0.26)',
    },
    day: {
      gradient: 'linear-gradient(135deg, #2c3e50 0%, #3498db 100%)',
      accent: '#38bdf8',
      glass: 'rgba(255, 255, 255, 0.08)',
      glassStrong: 'rgba(15, 23, 42, 0.48)',
      border: 'rgba(148, 163, 184, 0.16)',
      text: '#f8fafc',
      textMuted: 'rgba(226, 232, 240, 0.72)',
      overlay: 'rgba(2, 6, 23, 0.28)',
      shadow: '0 30px 84px rgba(14, 116, 144, 0.28)',
    },
    dusk: {
      gradient: 'linear-gradient(135deg, #1a2980 0%, #26d0ce 100%)',
      accent: '#22d3ee',
      glass: 'rgba(255, 255, 255, 0.08)',
      glassStrong: 'rgba(15, 23, 42, 0.50)',
      border: 'rgba(148, 163, 184, 0.18)',
      text: '#f8fafc',
      textMuted: 'rgba(226, 232, 240, 0.72)',
      overlay: 'rgba(2, 6, 23, 0.30)',
      shadow: '0 30px 84px rgba(14, 116, 144, 0.26)',
    },
    night: {
      gradient: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)',
      accent: '#6366f1',
      glass: 'rgba(255, 255, 255, 0.06)',
      glassStrong: 'rgba(15, 23, 42, 0.62)',
      border: 'rgba(129, 140, 248, 0.18)',
      text: '#f8fafc',
      textMuted: 'rgba(165, 180, 252, 0.78)',
      overlay: 'rgba(2, 6, 23, 0.38)',
      shadow: '0 32px 90px rgba(67, 56, 202, 0.30)',
    },
  },
  drizzle: {
    dawn: {
      gradient: 'linear-gradient(135deg, #373B44 0%, #4286f4 100%)',
      accent: '#60a5fa',
      glass: 'rgba(255, 255, 255, 0.08)',
      glassStrong: 'rgba(15, 23, 42, 0.48)',
      border: 'rgba(148, 163, 184, 0.16)',
      text: '#f8fafc',
      textMuted: 'rgba(226, 232, 240, 0.72)',
      overlay: 'rgba(2, 6, 23, 0.28)',
      shadow: '0 30px 84px rgba(51, 65, 85, 0.26)',
    },
    day: {
      gradient: 'linear-gradient(135deg, #536976 0%, #292E49 100%)',
      accent: '#7dd3fc',
      glass: 'rgba(255, 255, 255, 0.08)',
      glassStrong: 'rgba(15, 23, 42, 0.50)',
      border: 'rgba(148, 163, 184, 0.16)',
      text: '#f8fafc',
      textMuted: 'rgba(226, 232, 240, 0.74)',
      overlay: 'rgba(2, 6, 23, 0.30)',
      shadow: '0 30px 84px rgba(15, 23, 42, 0.28)',
    },
    dusk: {
      gradient: 'linear-gradient(135deg, #1a2980 0%, #26d0ce 100%)',
      accent: '#22d3ee',
      glass: 'rgba(255, 255, 255, 0.08)',
      glassStrong: 'rgba(15, 23, 42, 0.50)',
      border: 'rgba(148, 163, 184, 0.18)',
      text: '#f8fafc',
      textMuted: 'rgba(226, 232, 240, 0.72)',
      overlay: 'rgba(2, 6, 23, 0.30)',
      shadow: '0 30px 84px rgba(14, 116, 144, 0.24)',
    },
    night: {
      gradient: 'linear-gradient(135deg, #0f0c29 0%, #302b63 100%)',
      accent: '#818cf8',
      glass: 'rgba(255, 255, 255, 0.06)',
      glassStrong: 'rgba(15, 23, 42, 0.62)',
      border: 'rgba(129, 140, 248, 0.18)',
      text: '#f8fafc',
      textMuted: 'rgba(165, 180, 252, 0.78)',
      overlay: 'rgba(2, 6, 23, 0.38)',
      shadow: '0 32px 90px rgba(67, 56, 202, 0.30)',
    },
  },
  thunderstorm: {
    dawn: {
      gradient: 'linear-gradient(135deg, #232526 0%, #414345 100%)',
      accent: '#fbbf24',
      glass: 'rgba(255, 255, 255, 0.06)',
      glassStrong: 'rgba(15, 23, 42, 0.64)',
      border: 'rgba(148, 163, 184, 0.16)',
      text: '#f8fafc',
      textMuted: 'rgba(226, 232, 240, 0.70)',
      overlay: 'rgba(2, 6, 23, 0.34)',
      shadow: '0 32px 90px rgba(15, 23, 42, 0.38)',
    },
    day: {
      gradient: 'linear-gradient(135deg, #1f1c2c 0%, #928DAB 100%)',
      accent: '#fcd34d',
      glass: 'rgba(255, 255, 255, 0.06)',
      glassStrong: 'rgba(15, 23, 42, 0.60)',
      border: 'rgba(148, 163, 184, 0.16)',
      text: '#f8fafc',
      textMuted: 'rgba(226, 232, 240, 0.70)',
      overlay: 'rgba(2, 6, 23, 0.32)',
      shadow: '0 32px 90px rgba(15, 23, 42, 0.40)',
    },
    dusk: {
      gradient: 'linear-gradient(135deg, #0f0c29 0%, #302b63 100%)',
      accent: '#fde047',
      glass: 'rgba(255, 255, 255, 0.06)',
      glassStrong: 'rgba(15, 23, 42, 0.66)',
      border: 'rgba(148, 163, 184, 0.18)',
      text: '#f8fafc',
      textMuted: 'rgba(226, 232, 240, 0.72)',
      overlay: 'rgba(2, 6, 23, 0.40)',
      shadow: '0 34px 96px rgba(15, 23, 42, 0.46)',
    },
    night: {
      gradient: 'linear-gradient(135deg, #000000 0%, #434343 100%)',
      accent: '#eab308',
      glass: 'rgba(255, 255, 255, 0.05)',
      glassStrong: 'rgba(15, 23, 42, 0.68)',
      border: 'rgba(148, 163, 184, 0.14)',
      text: '#f8fafc',
      textMuted: 'rgba(226, 232, 240, 0.68)',
      overlay: 'rgba(0, 0, 0, 0.46)',
      shadow: '0 34px 100px rgba(0, 0, 0, 0.52)',
    },
  },
  snow: {
    dawn: {
      gradient: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
      accent: '#e2e8f0',
      glass: 'rgba(255, 255, 255, 0.08)',
      glassStrong: 'rgba(15, 23, 42, 0.56)',
      border: 'rgba(255, 255, 255, 0.12)',
      text: '#f1f5f9',
      textMuted: '#94a3b8',
      overlay: 'rgba(15, 23, 42, 0.28)',
      shadow: '0 28px 80px rgba(15, 23, 42, 0.28)',
    },
    day: {
      gradient: 'linear-gradient(135deg, #334155 0%, #0f172a 100%)',
      accent: '#f1f5f9',
      glass: 'rgba(255, 255, 255, 0.08)',
      glassStrong: 'rgba(15, 23, 42, 0.56)',
      border: 'rgba(255, 255, 255, 0.12)',
      text: '#f1f5f9',
      textMuted: '#94a3b8',
      overlay: 'rgba(15, 23, 42, 0.28)',
      shadow: '0 28px 80px rgba(15, 23, 42, 0.28)',
    },
    dusk: {
      gradient: 'linear-gradient(135deg, #bdc3c7 0%, #2c3e50 100%)',
      accent: '#cbd5e1',
      glass: 'rgba(255, 255, 255, 0.12)',
      glassStrong: 'rgba(15, 23, 42, 0.44)',
      border: 'rgba(148, 163, 184, 0.18)',
      text: '#f8fafc',
      textMuted: 'rgba(226, 232, 240, 0.72)',
      overlay: 'rgba(2, 6, 23, 0.26)',
      shadow: '0 28px 76px rgba(71, 85, 105, 0.24)',
    },
    night: {
      gradient: 'linear-gradient(135deg, #2c3e50 0%, #4ca1af 100%)',
      accent: '#e2e8f0',
      glass: 'rgba(255, 255, 255, 0.08)',
      glassStrong: 'rgba(15, 23, 42, 0.56)',
      border: 'rgba(148, 163, 184, 0.18)',
      text: '#f8fafc',
      textMuted: 'rgba(226, 232, 240, 0.74)',
      overlay: 'rgba(2, 6, 23, 0.34)',
      shadow: '0 30px 86px rgba(15, 23, 42, 0.34)',
    },
  },
  mist: {
    dawn: {
      gradient: 'linear-gradient(135deg, #606c88 0%, #3f4c6b 100%)',
      accent: '#94a3b8',
      glass: 'rgba(255, 255, 255, 0.08)',
      glassStrong: 'rgba(15, 23, 42, 0.46)',
      border: 'rgba(148, 163, 184, 0.16)',
      text: '#f8fafc',
      textMuted: 'rgba(226, 232, 240, 0.72)',
      overlay: 'rgba(2, 6, 23, 0.28)',
      shadow: '0 30px 84px rgba(51, 65, 85, 0.26)',
    },
    day: {
      gradient: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
      accent: '#cbd5e1',
      glass: 'rgba(255, 255, 255, 0.10)',
      glassStrong: 'rgba(15, 23, 42, 0.42)',
      border: 'rgba(148, 163, 184, 0.18)',
      text: '#f8fafc',
      textMuted: 'rgba(226, 232, 240, 0.70)',
      overlay: 'rgba(2, 6, 23, 0.24)',
      shadow: '0 28px 78px rgba(71, 85, 105, 0.22)',
    },
    dusk: {
      gradient: 'linear-gradient(135deg, #485563 0%, #29323c 100%)',
      accent: '#94a3b8',
      glass: 'rgba(255, 255, 255, 0.08)',
      glassStrong: 'rgba(15, 23, 42, 0.52)',
      border: 'rgba(148, 163, 184, 0.16)',
      text: '#f8fafc',
      textMuted: 'rgba(226, 232, 240, 0.72)',
      overlay: 'rgba(2, 6, 23, 0.30)',
      shadow: '0 30px 84px rgba(15, 23, 42, 0.28)',
    },
    night: {
      gradient: 'linear-gradient(135deg, #141e30 0%, #243b55 100%)',
      accent: '#64748b',
      glass: 'rgba(255, 255, 255, 0.06)',
      glassStrong: 'rgba(15, 23, 42, 0.60)',
      border: 'rgba(148, 163, 184, 0.16)',
      text: '#f8fafc',
      textMuted: 'rgba(226, 232, 240, 0.74)',
      overlay: 'rgba(2, 6, 23, 0.34)',
      shadow: '0 32px 90px rgba(15, 23, 42, 0.40)',
    },
  },
  unknown: {
    dawn: {
      gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      accent: '#a78bfa',
      glass: 'rgba(255, 255, 255, 0.10)',
      glassStrong: 'rgba(15, 23, 42, 0.44)',
      border: 'rgba(255, 255, 255, 0.16)',
      text: '#f8fafc',
      textMuted: 'rgba(226, 232, 240, 0.72)',
      overlay: 'rgba(2, 6, 23, 0.26)',
      shadow: '0 28px 80px rgba(76, 29, 149, 0.22)',
    },
    day: {
      gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      accent: '#818cf8',
      glass: 'rgba(255, 255, 255, 0.10)',
      glassStrong: 'rgba(15, 23, 42, 0.44)',
      border: 'rgba(255, 255, 255, 0.16)',
      text: '#f8fafc',
      textMuted: 'rgba(226, 232, 240, 0.72)',
      overlay: 'rgba(2, 6, 23, 0.24)',
      shadow: '0 28px 80px rgba(79, 70, 229, 0.22)',
    },
    dusk: {
      gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      accent: '#a78bfa',
      glass: 'rgba(255, 255, 255, 0.10)',
      glassStrong: 'rgba(15, 23, 42, 0.46)',
      border: 'rgba(255, 255, 255, 0.16)',
      text: '#f8fafc',
      textMuted: 'rgba(226, 232, 240, 0.72)',
      overlay: 'rgba(2, 6, 23, 0.28)',
      shadow: '0 28px 80px rgba(76, 29, 149, 0.22)',
    },
    night: {
      gradient: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
      accent: '#6366f1',
      glass: 'rgba(255, 255, 255, 0.06)',
      glassStrong: 'rgba(15, 23, 42, 0.64)',
      border: 'rgba(129, 140, 248, 0.16)',
      text: '#f8fafc',
      textMuted: 'rgba(165, 180, 252, 0.78)',
      overlay: 'rgba(2, 6, 23, 0.36)',
      shadow: '0 32px 90px rgba(15, 23, 42, 0.42)',
    },
  },
};

export function getTheme(icon: string, description: string, sunrise: number, sunset: number, now?: number): ThemeConfig {
  const condition = getWeatherCondition(icon, description);
  const unixNow = now ?? Math.floor(Date.now() / 1000);
  const timeOfDay = getTimeOfDay(unixNow, sunrise, sunset);
  const theme = THEMES[condition][timeOfDay];
  return { condition, timeOfDay, ...theme };
}

export function windDirection(deg: number): string {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return dirs[Math.round(deg / 45) % 8];
}

export function uvLabel(uv: number): string {
  if (uv <= 2) return 'Low';
  if (uv <= 5) return 'Moderate';
  if (uv <= 7) return 'High';
  if (uv <= 10) return 'Very High';
  return 'Extreme';
}

export function aqiColor(aqi: number): string {
  const colors = ['', '#22c55e', '#84cc16', '#eab308', '#f97316', '#ef4444'];
  return colors[aqi] ?? '#94a3b8';
}
