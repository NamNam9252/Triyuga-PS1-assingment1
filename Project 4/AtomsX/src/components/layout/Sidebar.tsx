import { GripVertical, X } from 'lucide-react';
import { useWeatherStore } from '../../store/useWeatherStore';

export function Sidebar() {
  const favorites = useWeatherStore((s) => s.favorites);
  const activeCityId = useWeatherStore((s) => s.activeCityId);
  const weatherByCity = useWeatherStore((s) => s.weatherByCity);
  const setActiveCity = useWeatherStore((s) => s.setActiveCity);
  const loadWeatherForCity = useWeatherStore((s) => s.loadWeatherForCity);
  const removeFavorite = useWeatherStore((s) => s.removeFavorite);
  const reorderFavorites = useWeatherStore((s) => s.reorderFavorites);

  const handleDragStart = (e: React.DragEvent, index: number) => {
    e.dataTransfer.setData('text/plain', String(index));
  };

  const handleDrop = (e: React.DragEvent, toIndex: number) => {
    e.preventDefault();
    const fromIndex = Number(e.dataTransfer.getData('text/plain'));
    if (fromIndex !== toIndex) reorderFavorites(fromIndex, toIndex);
  };

  return (
    <aside className="sidebar" aria-label="Saved cities">
      <h2>Saved Cities</h2>
      <ul className="city-list">
        {favorites.map((city, index) => {
          const weather = weatherByCity[city.id];
          const isActive = city.id === activeCityId;
          return (
            <li
              key={city.id}
              className={`city-card ${isActive ? 'active' : ''}`}
              draggable
              onDragStart={(e) => handleDragStart(e, index)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => handleDrop(e, index)}
            >
              <GripVertical size={14} className="drag-handle" aria-hidden />
              <button
                type="button"
                className="city-card-btn"
                onClick={() => {
                  setActiveCity(city.id);
                  void loadWeatherForCity(city);
                }}
              >
                <span className="city-name">{city.name}</span>
                <span className="city-country">{city.country}</span>
                {weather && (
                  <span className="city-temp">{Math.round(weather.current.temp)}°C</span>
                )}
              </button>
              <button
                type="button"
                className="icon-btn remove-btn"
                onClick={() => removeFavorite(city.id)}
                aria-label={`Remove ${city.name}`}
              >
                <X size={14} />
              </button>
            </li>
          );
        })}
      </ul>
      {favorites.length === 0 && (
        <p className="sidebar-empty">Search and save up to 5 cities</p>
      )}
    </aside>
  );
}
