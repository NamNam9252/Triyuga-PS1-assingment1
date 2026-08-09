import { useEffect, useState } from 'react';
import Lottie from 'lottie-react';

const LOTTIE_URLS: Record<string, string> = {
  clear: 'https://assets2.lottiefiles.com/packages/lf20_xlky4kvh.json',
  clouds: 'https://assets9.lottiefiles.com/packages/lf20_jk06a1cf.json',
  rain: 'https://assets4.lottiefiles.com/packages/lf20_bkwbwauj.json',
  drizzle: 'https://assets4.lottiefiles.com/packages/lf20_bkwbwauj.json',
  thunderstorm: 'https://assets1.lottiefiles.com/packages/lf20_kxsdjytj.json',
  snow: 'https://assets3.lottiefiles.com/packages/lf20_tfa2jwpj.json',
  mist: 'https://assets9.lottiefiles.com/packages/lf20_jk06a1cf.json',
  unknown: 'https://assets2.lottiefiles.com/packages/lf20_xlky4kvh.json',
};

interface WeatherIconProps {
  condition: string;
  size?: number;
}

export function WeatherIcon({ condition, size = 120 }: WeatherIconProps) {
  const [animation, setAnimation] = useState<object | null>(null);

  useEffect(() => {
    const url = LOTTIE_URLS[condition] ?? LOTTIE_URLS.unknown;
    fetch(url)
      .then((r) => r.json())
      .then(setAnimation)
      .catch(() => setAnimation(null));
  }, [condition]);

  if (!animation) {
    return (
      <div className={`weather-icon weather-icon-${condition} weather-icon-fallback`} style={{ width: size, height: size }}>
        <span role="img" aria-label={condition}>🌤️</span>
      </div>
    );
  }

  return (
    <div className={`weather-icon weather-icon-${condition}`} style={{ width: size, height: size }}>
      <Lottie animationData={animation} loop autoplay />
    </div>
  );
}
