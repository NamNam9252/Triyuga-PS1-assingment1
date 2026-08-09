import { useEffect, useState } from 'react';
import { Sparkles, RefreshCw } from 'lucide-react';
import { generateWeatherBrief } from '../../services/aiService';
import type { WeatherBundle } from '../../types/weather';

interface AIBriefProps {
  weather: WeatherBundle;
}

export function AIBrief({ weather }: AIBriefProps) {
  const [brief, setBrief] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const city = weather.current.cityName;
    const dateKey = new Date().toDateString();
    localStorage.removeItem(`atmosx-brief-${city}-${dateKey}`);
    const result = await generateWeatherBrief(weather);
    setBrief(result);
    setLoading(false);
  };

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    generateWeatherBrief(weather).then((result) => {
      if (!cancelled) {
        setBrief(result);
        setLoading(false);
      }
    });
    return () => { cancelled = true; };
  }, [weather.current.cityName, weather.fetchedAt]);

  return (
    <div className="ai-brief card">
      <div className="ai-brief-header">
        <div className="ai-brief-title">
          <Sparkles size={18} aria-hidden />
          <h3>Daily Weather Brief</h3>
        </div>
        <button
          type="button"
          className="icon-btn"
          onClick={load}
          disabled={loading}
          aria-label="Refresh brief"
        >
          <RefreshCw size={16} className={loading ? 'spin' : ''} />
        </button>
      </div>
      {loading ? (
        <div className="ai-brief-skeleton" aria-busy="true">
          <div className="skeleton-line" />
          <div className="skeleton-line short" />
        </div>
      ) : (
        <p className="ai-brief-text">{brief}</p>
      )}
      <p className="ai-brief-note">Powered by Groq AI · Refreshes daily</p>
    </div>
  );
}
