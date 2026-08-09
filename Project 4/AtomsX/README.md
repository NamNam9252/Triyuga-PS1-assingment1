# AtmosX

AtmosX is a weather intelligence dashboard built with React, TypeScript, and Vite. It combines live weather data, AI-generated briefings, persistent alerts, saved cities, an interactive map, and dynamic weather-aware theming into a single app.

The app is designed to feel like a real weather product, not a generic dashboard. It adapts to weather condition, time of day, and the selected city so the interface feels alive instead of static.

## What You Can Do

- Check real-time weather for your current location
- Search any city and open its weather instantly
- Save up to 5 favorite cities and reorder them
- Switch between light and dark mode
- View forecast charts and daily/hourly trends
- Compare weather across cities
- Create weather alerts and keep them after refresh
- Explore weather on an interactive map
- Read an AI-powered daily weather brief
- Use the app offline with cached weather data where available

## Tech Stack

- React 19
- TypeScript
- Vite
- Zustand for state management and persistence
- TanStack Query for data orchestration
- Leaflet and React Leaflet for maps
- Recharts for charts
- Lottie for animated weather icons
- Lucide React for icons
- Vite PWA Plugin for offline support

## Data Sources

AtmosX uses a layered weather and location stack:

- OpenWeatherMap for weather, geocoding, and air quality
- Open-Meteo as a fallback for city search and weather data
- Nominatim as a fallback for reverse geocoding
- Groq for AI weather briefs when an API key is available

If the Groq key is missing, AtmosX automatically falls back to a local-generated brief.

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Create environment variables

Create a `.env` file in the project root and add:

```env
VITE_OPENWEATHER_API_KEY=your_openweather_api_key_here
VITE_GROQ_API_KEY=your_groq_api_key_here
```

### 3. Run the development server

```bash
npm run dev
```

### 4. Build for production

```bash
npm run build
```

### 5. Preview the production build

```bash
npm run preview
```

## API Keys

### OpenWeatherMap

Required for the main weather experience.

You need access to:

- Weather data
- One Call API
- Geocoding API
- Air pollution data, if you want air quality values

If the OpenWeatherMap request fails, AtmosX attempts fallback providers so the app can still work in many cases.

### Groq

Optional.

If present, AtmosX uses Groq to generate a short daily weather brief. If not present, it shows a built-in fallback summary instead.

## How To Use The App

### Dashboard

The dashboard is the main home screen.

1. Allow location access when prompted to see your current weather.
2. Use the search bar to find a city.
3. Click a city from search results to load its weather.
4. Click a saved city in the sidebar to switch the dashboard to that city.

The dashboard displays the active city’s conditions, summary metrics, and weather intelligence cards.

### Saved Cities

The sidebar stores your favorite cities.

- Saved cities persist after refresh
- Clicking a city loads its weather immediately
- Cities can be reordered by drag and drop
- Removing a city updates the saved list right away

### Forecast

The forecast page shows short- and long-range weather trends, including charts for temperature, wind, humidity, and precipitation.

### Compare

The comparison page is useful when you want to compare multiple saved cities side by side.

### Alerts

The alerts page lets you create threshold-based weather alerts.

- Alerts persist after refresh
- Alert history is kept separately
- The page shows a restoring state while the store rehydrates

### Map

The map page uses an interactive weather map.

- Pan and zoom around the world
- Inspect weather by location
- Use map overlays and click-to-query behavior

## Theme And Visual System

AtmosX uses live weather and live time to drive the visual system.

- Day and night are detected from the current time
- Weather conditions influence gradients, background motion, and glow
- Light and dark mode are both supported
- Theme settings persist across refresh

The app does not use a fixed background look. It changes based on weather conditions such as clear, cloudy, rainy, snowy, thunderstorm, and night.

## Persistence Behavior

AtmosX saves important state locally in the browser.

Persisted state includes:

- Saved cities
- Active city selection
- Theme mode
- Alerts and alert history

This means your app still feels the same after a refresh.

## How It Works

### App Startup

When the app opens, it:

1. Restores persisted favorites, theme, and alerts
2. Requests current geolocation weather if location is available
3. Loads saved city weather when favorites already exist
4. Evaluates alerts against the active weather

### City Selection

There are two ways to switch cities:

- Search and select a city from the search bar
- Click a city in the saved cities sidebar

Both paths load weather for the selected city, so the dashboard updates immediately.

### Weather Refreshing

The active city weather refreshes periodically so the dashboard stays current. The current-location flow also updates without replacing your saved cities.

### AI Briefing

The AI brief uses the active weather data to generate a short human-readable summary. If the AI request fails or the API key is missing, the app falls back to a local summary.

## Project Structure

```text
src/
├── components/
│   ├── alerts/
│   ├── cities/
│   ├── dashboard/
│   ├── forecast/
│   ├── layout/
│   └── map/
├── hooks/
├── pages/
├── services/
├── store/
├── styles/
├── types/
└── utils/
```

### Important Files

- [src/App.tsx](src/App.tsx) - app bootstrap, routing, geolocation, and refresh logic
- [src/components/layout/Layout.tsx](src/components/layout/Layout.tsx) - main shell, header, and theme toggle
- [src/store/useWeatherStore.ts](src/store/useWeatherStore.ts) - weather state, favorites, active city, theme mode
- [src/store/useAlertStore.ts](src/store/useAlertStore.ts) - alert rules, history, and persistence
- [src/services/weatherApi.ts](src/services/weatherApi.ts) - weather, geocoding, fallback providers, and caching
- [src/services/aiService.ts](src/services/aiService.ts) - AI brief generation and fallback summary
- [src/hooks/useWeatherTheme.ts](src/hooks/useWeatherTheme.ts) - weather and time-based theme variables

## Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Preview the production build locally |

## Troubleshooting

### The app says OpenWeatherMap key is missing

Make sure your `.env` file includes `VITE_OPENWEATHER_API_KEY` and that you restarted the dev server after editing it.

### Search works but the dashboard does not change

Click the city again or wait for the weather request to finish. Saved-city clicks trigger a fresh weather load, so slow networks can take a moment.

### My alerts disappeared after refresh

Alerts should persist locally. If they do not, check whether browser storage is being blocked for the site.

### The map or weather panel looks stale

Refresh the page or switch to another city and back. The app keeps cached data when offline and refetches when possible.

### Geolocation does not work

Your browser may be blocking location access. Allow permission for the site, then reload the page.

## Deployment

AtmosX is a static frontend app, so it can be deployed anywhere that serves the built `dist/` folder.

Common choices:

- Vercel
- Netlify
- GitHub Pages
- Any static file host

Before deploying, make sure the required environment variables are configured in the host platform.

## Notes For Development

- The app is intentionally client-side and does not require a custom backend.
- Fallback providers are used to keep the experience usable when the primary API fails.
- UI state is designed to survive refreshes, including favorites, theme, and alerts.
- Weather visuals are driven by live conditions, not a fixed decorative theme.

## License

MIT
