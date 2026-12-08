const API_BASE = 'https://api.openweathermap.org';

function getApiKey() {
  const apiKey = import.meta.env.VITE_OPENWEATHER_API_KEY;
  if (!apiKey) {
    throw new Error('Set VITE_OPENWEATHER_API_KEY in .env.local (copy .env.example) to load live weather.');
  }
  return apiKey;
}

async function fetchJson(url, label, signal) {
  let response;
  try {
    response = await fetch(url, { signal });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new Error('Unable to connect. Check your internet connection and try again.');
  }

  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error(`We couldn't read the ${label.toLowerCase()} response. Please try again.`);
  }

  if (!response.ok) {
    const code = Number(data.cod);
    if (code === 401) throw new Error('The weather API key is invalid or not active. Check VITE_OPENWEATHER_API_KEY.');
    if (code === 404) throw new Error('We couldn’t find that location. Try a nearby city or a more specific search.');
    if (code === 429) throw new Error('The weather service is receiving too many requests. Please wait a moment and retry.');
    throw new Error(data.message ? `${label}: ${data.message}` : `${label} is unavailable right now (${response.status}).`);
  }
  return data;
}

function withApiKey(path, values = {}) {
  const params = new URLSearchParams({ ...values, appid: getApiKey() });
  return `${API_BASE}${path}?${params}`;
}

export async function searchCities(query, signal) {
  const data = await fetchJson(
    withApiKey('/geo/1.0/direct', { q: query.trim(), limit: '8' }),
    'Location search',
    signal,
  );
  if (signal?.aborted) return [];
  return data.map((place, index) => ({
    id: `${place.lat}-${place.lon}-${place.country}-${index}`,
    name: place.name,
    admin: place.state || '',
    countryCode: place.country || '',
    latitude: place.lat,
    longitude: place.lon,
  }));
}

export async function getWeather(place, unit = 'celsius', signal) {
  const units = unit === 'fahrenheit' ? 'imperial' : 'metric';
  const coordinates = {
    lat: String(place.latitude),
    lon: String(place.longitude),
    units,
  };
  const [current, forecast] = await Promise.all([
    fetchJson(withApiKey('/data/2.5/weather', coordinates), 'Current weather', signal),
    fetchJson(withApiKey('/data/2.5/forecast', coordinates), 'Forecast', signal),
  ]);
  if (signal?.aborted) return null;
  return normalizeWeather(current, forecast);
}

function getLocalDateKey(timestamp, timezoneOffset) {
  const shifted = new Date((timestamp + timezoneOffset) * 1000);
  return `${shifted.getUTCFullYear()}-${String(shifted.getUTCMonth() + 1).padStart(2, '0')}-${String(shifted.getUTCDate()).padStart(2, '0')}`;
}

function normalizeWeather(current, forecast) {
  if (!current?.main || !current?.weather?.[0] || !Array.isArray(forecast?.list)) {
    throw new Error('The forecast data is incomplete. Please try again.');
  }

  const timezoneOffset = Number(current.timezone) || 0;
  const byDate = new Map();
  for (const entry of forecast.list) {
    const date = getLocalDateKey(entry.dt, timezoneOffset);
    if (!byDate.has(date)) byDate.set(date, []);
    byDate.get(date).push(entry);
  }

  const daily = [...byDate.entries()].slice(0, 5).map(([date, entries]) => {
    const representative = entries.reduce((closest, entry) => {
      const localHour = new Date((entry.dt + timezoneOffset) * 1000).getUTCHours();
      const closestHour = new Date((closest.dt + timezoneOffset) * 1000).getUTCHours();
      return Math.abs(localHour - 12) < Math.abs(closestHour - 12) ? entry : closest;
    });
    return {
      date,
      code: representative.weather[0].main,
      description: representative.weather[0].description,
      icon: representative.weather[0].icon,
      high: Math.max(...entries.map((entry) => entry.main.temp_max)),
      low: Math.min(...entries.map((entry) => entry.main.temp_min)),
      precipitation: Math.round(Math.max(...entries.map((entry) => (entry.pop || 0) * 100))),
    };
  });

  const hourly = forecast.list.slice(0, 12).map((entry) => ({
    time: entry.dt,
    temperature: entry.main.temp,
    code: entry.weather[0].main,
    description: entry.weather[0].description,
    icon: entry.weather[0].icon,
    precipitation: Math.round((entry.pop || 0) * 100),
  }));

  const condition = current.weather[0];
  return {
    location: {
      name: current.name,
      countryCode: current.sys?.country ?? '',
      latitude: current.coord?.lat,
      longitude: current.coord?.lon,
    },
    current: {
      time: current.dt,
      timezoneOffset,
      sunrise: current.sys?.sunrise ?? null,
      sunset: current.sys?.sunset ?? null,
      temperature: current.main.temp,
      feelsLike: current.main.feels_like,
      humidity: current.main.humidity,
      isDay: condition.icon?.endsWith('d') ?? true,
      precipitation: current.rain?.['1h'] ?? current.snow?.['1h'] ?? 0,
      code: condition.main,
      description: condition.description,
      icon: condition.icon,
      clouds: current.clouds?.all ?? 0,
      pressure: current.main.pressure,
      windSpeed: current.wind?.speed ?? 0,
      windDirection: current.wind?.deg ?? 0,
      visibility: current.visibility ?? null,
    },
    hourly,
    daily,
  };
}
