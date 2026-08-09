import type { WeatherBundle } from '../types/weather';
import { getCityLocalTimeString, getGreeting, getPartOfDay } from '../utils/weatherHelpers';

const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY;
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';

function buildFallbackBrief(weather: WeatherBundle): string {
  const { current, daily } = weather;
  const today = daily[0];
  const rainChance = today ? Math.round(today.pop * 100) : 0;
  const high = today ? Math.round(today.tempMax) : Math.round(current.temp);
  const low = today ? Math.round(today.tempMin) : Math.round(current.feelsLike);
  const greeting = getGreeting(current.timezone);

  return (
    `${greeting}! It's ${Math.round(current.temp)}°C and ${current.description} in ${current.cityName} right now. ` +
    `Expect a high of ${high}° and low of ${low}° today with ${rainChance}% chance of precipitation. ` +
    `Humidity is at ${current.humidity}% and winds are ${Math.round(current.windSpeed * 3.6)} km/h — ` +
    `${rainChance > 60 ? 'keep an umbrella handy!' : 'looks like a decent day ahead.'}`
  );
}

export async function generateWeatherBrief(weather: WeatherBundle): Promise<string> {
  const cacheKey = `atmosx-brief-${weather.current.cityName}-${new Date().toDateString()}`;
  const cached = localStorage.getItem(cacheKey);
  if (cached) return cached;

  if (!GROQ_API_KEY || GROQ_API_KEY === 'your_groq_api_key_here') {
    return buildFallbackBrief(weather);
  }

  const { current, daily, airQuality } = weather;
  const today = daily[0];
  const localTime = getCityLocalTimeString(current.timezone);
  const greeting = getGreeting(current.timezone);
  const partOfDay = getPartOfDay(current.timezone);

  const context = {
    city: `${current.cityName}, ${current.country}`,
    localTime,
    partOfDay,
    greeting,
    current: {
      temp: Math.round(current.temp),
      feelsLike: Math.round(current.feelsLike),
      description: current.description,
      humidity: current.humidity,
      windKmh: Math.round(current.windSpeed * 3.6),
      uvIndex: current.uvIndex,
      visibilityKm: (current.visibility / 1000).toFixed(1),
    },
    today: today
      ? {
          high: Math.round(today.tempMax),
          low: Math.round(today.tempMin),
          rainChance: Math.round(today.pop * 100),
          description: today.description,
        }
      : null,
    airQuality: airQuality?.label ?? 'unavailable',
    weekAhead: daily.slice(0, 7).map((d) => ({
      high: Math.round(d.tempMax),
      low: Math.round(d.tempMin),
      rain: Math.round(d.pop * 100),
    })),
  };

  try {
    const res = await fetch(GROQ_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          {
            role: 'system',
            content:
              `You are a friendly weather assistant. The user's city local time is ${localTime} (${partOfDay}). Start with "${greeting}!" and write a concise 2-3 sentence weather brief. Be conversational and practical — mention commute or outdoor activity advice when relevant to the time of day. No bullet points.`,
          },
          {
            role: 'user',
            content: `Generate a weather brief for: ${JSON.stringify(context)}`,
          },
        ],
        max_tokens: 200,
        temperature: 0.7,
      }),
    });

    if (!res.ok) throw new Error('Groq API failed');
    const data = (await res.json()) as {
      choices: { message: { content: string } }[];
    };
    const brief = data.choices[0]?.message?.content?.trim() ?? buildFallbackBrief(weather);
    localStorage.setItem(cacheKey, brief);
    return brief;
  } catch {
    return buildFallbackBrief(weather);
  }
}
