import { useEffect, useState } from 'react';
import { useWeatherStore } from '../store/useWeatherStore';
import { getTheme } from '../utils/weatherHelpers';

type ThemeVars = {
  bgGradient: string;
  accent: string;
  glass: string;
  glassStrong: string;
  border: string;
  text: string;
  textMuted: string;
  overlay: string;
  shadow: string;
  pageBg: string;
};

function buildThemeVars(theme: ReturnType<typeof getTheme> | null): ThemeVars {
  return {
    bgGradient: theme?.gradient ?? 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
    accent: theme?.accent ?? '#94a3b8',
    glass: theme?.glass ?? 'rgba(255, 255, 255, 0.08)',
    glassStrong: theme?.glassStrong ?? 'rgba(15, 23, 42, 0.56)',
    border: theme?.border ?? 'rgba(255, 255, 255, 0.12)',
    text: theme?.text ?? '#f1f5f9',
    textMuted: theme?.textMuted ?? '#94a3b8',
    overlay: theme?.overlay ?? 'rgba(15, 23, 42, 0.28)',
    shadow: theme?.shadow ?? '0 28px 80px rgba(15, 23, 42, 0.28)',
    pageBg: '#08111f',
  };
}

function applyTheme(theme: ReturnType<typeof getTheme> | null) {
  const palette = buildThemeVars(theme);
  const root = document.documentElement.style;
  root.setProperty('--bg-gradient', palette.bgGradient);
  root.setProperty('--accent', palette.accent);
  root.setProperty('--glass', palette.glass);
  root.setProperty('--glass-strong', palette.glassStrong);
  root.setProperty('--glass-border', palette.border);
  root.setProperty('--text', palette.text);
  root.setProperty('--text-muted', palette.textMuted);
  root.setProperty('--bg-overlay', palette.overlay);
  root.setProperty('--card-shadow', palette.shadow);
  root.setProperty('--page-bg', palette.pageBg);
  document.documentElement.dataset.condition = theme?.condition ?? 'unknown';
  document.documentElement.dataset.time = theme?.timeOfDay ?? 'day';
  document.documentElement.dataset.theme = 'dark';
  document.documentElement.style.colorScheme = 'dark';
}

export function useWeatherTheme() {
  const weather = useWeatherStore((s) => s.getActiveWeather());
  const [now, setNow] = useState(() => Math.floor(Date.now() / 1000));

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(Math.floor(Date.now() / 1000));
    }, 60000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!weather) {
      applyTheme(null);
      return;
    }
    const { current } = weather;
    const theme = getTheme(current.icon, current.description, current.sunrise, current.sunset, now);
    applyTheme(theme);
  }, [weather, now]);

  return weather
    ? getTheme(
        weather.current.icon,
        weather.current.description,
        weather.current.sunrise,
        weather.current.sunset,
        now,
      )
    : null;
}

  export { applyTheme };
