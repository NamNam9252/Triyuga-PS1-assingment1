import { useEffect, useState } from 'react';
import { formatTime, getCityLocalTimeString, getGreeting } from '../../utils/weatherHelpers';
import { WeatherIcon } from './WeatherIcon';
import type { WeatherBundle } from '../../types/weather';
import { useWeatherTheme } from '../../hooks/useWeatherTheme';
import { Clock } from 'lucide-react';

interface WeatherHeroProps {
  weather: WeatherBundle;
}

export function WeatherHero({ weather }: WeatherHeroProps) {
  const theme = useWeatherTheme();
  const { current } = weather;
  const [localTime, setLocalTime] = useState(() => getCityLocalTimeString(current.timezone));
  const [greeting, setGreeting] = useState(() => getGreeting(current.timezone));

  useEffect(() => {
    setLocalTime(getCityLocalTimeString(current.timezone));
    setGreeting(getGreeting(current.timezone));
    const timer = setInterval(() => {
      setLocalTime(getCityLocalTimeString(current.timezone));
      setGreeting(getGreeting(current.timezone));
    }, 30000);
    return () => clearInterval(timer);
  }, [current.timezone]);

  return (
    <section className="weather-hero card glass" aria-label="Current weather">
      <div className="hero-content">
        <div className="hero-main">
          <div className="hero-location">
            <h1>{current.cityName}</h1>
            <span className="hero-country">{current.country}</span>
          </div>
          <div className="hero-local-time">
            <Clock size={14} aria-hidden />
            <span className="local-time-value">{localTime}</span>
            <span className="local-time-label">local time</span>
          </div>
          <p className="hero-greeting">{greeting}!</p>
          <div className="hero-temp-row">
            <span className="hero-temp">{Math.round(current.temp)}°</span>
            <WeatherIcon condition={theme?.condition ?? 'unknown'} size={100} />
          </div>
          <p className="hero-desc">{current.description}</p>
          <div className="hero-sun-times">
            <span>↑ {formatTime(current.sunrise, current.timezone)}</span>
            <span>↓ {formatTime(current.sunset, current.timezone)}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
