import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Search, X, MapPin } from 'lucide-react';
import { searchCities } from '../../services/weatherApi';
import { useWeatherStore } from '../../store/useWeatherStore';

export function CitySearch() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<
    { name: string; country: string; lat: number; lon: number; label: string }[]
  >([]);
  const [searching, setSearching] = useState(false);
  const [resultsStyle, setResultsStyle] = useState<React.CSSProperties | null>(null);
  const loadWeatherByCoords = useWeatherStore((s) => s.loadWeatherByCoords);
  const favorites = useWeatherStore((s) => s.favorites);
  const inputWrapRef = useRef<HTMLDivElement>(null);

  const latestQuery = useRef('');

  useEffect(() => {
    const updatePosition = () => {
      const el = inputWrapRef.current;
      if (!el || results.length === 0) {
        setResultsStyle(null);
        return;
      }
      const rect = el.getBoundingClientRect();
      setResultsStyle({
        position: 'fixed',
        top: rect.bottom + 6,
        left: rect.left,
        width: rect.width,
        zIndex: 2000,
      });
    };

    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [results.length]);

  useLayoutEffect(() => {
    if (results.length === 0) setResultsStyle(null);
  }, [results.length]);

  const handleSearch = async (q: string) => {
    setQuery(q);
    latestQuery.current = q;
    if (q.length < 2) {
      setResults([]);
      return;
    }
    setSearching(true);
    try {
      const data = await searchCities(q);
      if (latestQuery.current === q) {
        setResults(data);
      }
    } catch {
      if (latestQuery.current === q) {
        setResults([]);
      }
    } finally {
      if (latestQuery.current === q) {
        setSearching(false);
      }
    }
  };

  const selectCity = (city: { name: string; country: string; lat: number; lon: number }) => {
    loadWeatherByCoords(city.lat, city.lon, city.name, city.country);
    setQuery('');
    setResults([]);
  };

  const atLimit = favorites.length >= 5;

  return (
    <div className="city-search">
      <div className="search-input-wrap" ref={inputWrapRef}>
        <Search size={16} aria-hidden />
        <input
          type="search"
          placeholder={atLimit ? 'Max 5 cities saved' : 'Search cities...'}
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          disabled={atLimit}
          aria-label="Search cities"
        />
        {query && (
          <button type="button" className="icon-btn" onClick={() => { setQuery(''); setResults([]); }} aria-label="Clear">
            <X size={14} />
          </button>
        )}
      </div>
      {searching && <p className="search-status">Searching...</p>}
      {results.length > 0 && resultsStyle && createPortal(
        <ul className="search-results" role="listbox" style={resultsStyle}>
          {results.map((r) => (
            <li key={`${r.lat}-${r.lon}`}>
              <button type="button" onClick={() => selectCity(r)} role="option">
                <MapPin size={14} aria-hidden />
                {r.label}
              </button>
            </li>
          ))}
        </ul>,
        document.body,
      )}
    </div>
  );
}
