import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import type { WeatherBundle } from '../../types/weather';
import { formatHour, formatDay } from '../../utils/weatherHelpers';

interface ForecastChartsProps {
  weather: WeatherBundle;
}

export function ForecastCharts({ weather }: ForecastChartsProps) {
  const { hourly, daily, current } = weather;
  const tz = current.timezone;

  const hourlyData = hourly.map((h) => ({
    time: formatHour(h.dt, tz),
    temp: Math.round(h.temp),
    humidity: h.humidity,
    wind: Math.round(h.windSpeed * 3.6),
    pop: Math.round(h.pop * 100),
    windDeg: h.windDeg,
  }));

  const dailyData = daily.map((d) => ({
    day: formatDay(d.dt, tz),
    high: Math.round(d.tempMax),
    low: Math.round(d.tempMin),
    pop: Math.round(d.pop * 100),
    humidity: d.humidity,
    wind: Math.round(d.windSpeed * 3.6),
    windDeg: d.windDeg,
  }));

  const windRadarData = hourly.slice(0, 8).map((h, i) => ({
    hour: formatHour(h.dt, tz),
    speed: Math.round(h.windSpeed * 3.6),
    angle: h.windDeg,
    index: i,
  }));

  return (
    <div className="forecast-charts">
      <div className="chart-card card">
        <h3>24-Hour Temperature</h3>
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={hourlyData}>
            <defs>
              <linearGradient id="tempGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--accent)" stopOpacity={0.4} />
                <stop offset="95%" stopColor="var(--accent)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
            <XAxis dataKey="time" stroke="rgba(255,255,255,0.5)" fontSize={11} />
            <YAxis stroke="rgba(255,255,255,0.5)" fontSize={11} unit="°" />
            <Tooltip
              contentStyle={{ background: '#1e293b', border: 'none', borderRadius: 8 }}
              labelStyle={{ color: '#94a3b8' }}
            />
            <Area type="monotone" dataKey="temp" stroke="var(--accent)" fill="url(#tempGrad)" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="chart-card card">
        <h3>Precipitation Probability</h3>
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={hourlyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
            <XAxis dataKey="time" stroke="rgba(255,255,255,0.5)" fontSize={11} />
            <YAxis stroke="rgba(255,255,255,0.5)" fontSize={11} unit="%" domain={[0, 100]} />
            <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: 8 }} />
            <Area type="monotone" dataKey="pop" stroke="#38bdf8" fill="#38bdf840" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="chart-card card">
        <h3>Humidity Trend</h3>
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={hourlyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
            <XAxis dataKey="time" stroke="rgba(255,255,255,0.5)" fontSize={11} />
            <YAxis stroke="rgba(255,255,255,0.5)" fontSize={11} unit="%" domain={[0, 100]} />
            <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: 8 }} />
            <Area type="monotone" dataKey="humidity" stroke="#a78bfa" fill="#a78bfa30" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="chart-card card">
        <h3>7-Day Forecast</h3>
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={dailyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
            <XAxis dataKey="day" stroke="rgba(255,255,255,0.5)" fontSize={11} />
            <YAxis stroke="rgba(255,255,255,0.5)" fontSize={11} unit="°" />
            <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: 8 }} />
            <Area type="monotone" dataKey="high" stroke="#f97316" fill="#f9731630" strokeWidth={2} name="High" />
            <Area type="monotone" dataKey="low" stroke="#38bdf8" fill="#38bdf820" strokeWidth={2} name="Low" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="chart-card card wind-radar-card">
        <h3>Wind Pattern (Next 8 Hours)</h3>
        <div className="wind-radar">
          {windRadarData.map((w) => (
            <div key={w.index} className="wind-radar-item">
              <div
                className="wind-arrow"
                style={{ transform: `rotate(${w.angle}deg)`, opacity: w.speed / 40 + 0.3 }}
                aria-hidden
              >
                ↑
              </div>
              <span className="wind-speed">{w.speed}</span>
              <span className="wind-hour">{w.hour}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
