import { useCallback, useEffect, useMemo, useState } from 'react';
import { CloudSun, MapPin } from 'lucide-react';
import Header from './components/Header.jsx';
import CurrentWeather from './components/CurrentWeather.jsx';
import DailyForecast from './components/DailyForecast.jsx';
import ErrorBanner from './components/ErrorBanner.jsx';
import HourlyForecast from './components/HourlyForecast.jsx';
import QuickCities from './components/QuickCities.jsx';
import SkeletonLoader from './components/SkeletonLoader.jsx';
import WeatherDetails from './components/WeatherDetails.jsx';
import { getWeather } from './api/weatherService.js';

const STORAGE_KEY = 'weatherly-global-preferences';
const DEFAULT_PLACE = {
  id: 'tashkent-UZ',
  name: 'Tashkent',
  countryCode: 'UZ',
  latitude: 41.2995,
  longitude: 69.2401,
};

function readPreferences() {
  try {
    const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || 'null');
    const place = stored?.place;
    if (place && Number.isFinite(place.latitude) && Number.isFinite(place.longitude)) {
      return {
        place: { ...DEFAULT_PLACE, ...place },
        unit: stored.unit === 'fahrenheit' ? 'fahrenheit' : 'celsius',
      };
    }
  } catch {
    return { place: DEFAULT_PLACE, unit: 'celsius' };
  }
  return { place: DEFAULT_PLACE, unit: 'celsius' };
}

export default function App() {
  const [preferences, setPreferences] = useState(readPreferences);
  const [weather, setWeather] = useState(null);
  const [now, setNow] = useState(() => new Date());
  const [loading, setLoading] = useState(true);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const { place, unit } = preferences;

  const loadWeather = useCallback(async (target, temperatureUnit, signal) => {
    try {
      setLoading(true);
      const forecast = await getWeather(target, temperatureUnit, signal);
      if (!signal.aborted && forecast) {
        setWeather(forecast);
        setError('');
        if (target.id === 'current-location' && forecast.location.name) {
          setPreferences((current) => ({
            ...current,
            place: {
              ...current.place,
              name: forecast.location.name,
              countryCode: forecast.location.countryCode,
            },
          }));
        }
      }
    } catch (requestError) {
      if (!signal.aborted) setError(requestError.message || 'An unexpected error occurred.');
    } finally {
      if (!signal.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadWeather(place, unit, controller.signal);
    return () => controller.abort();
  }, [place.latitude, place.longitude, unit, revision, loadWeather]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
    } catch {
      setError('Your browser could not save preferences. Weather will still work for this session.');
    }
  }, [preferences]);

  const selectPlace = useCallback((nextPlace) => {
    setWeather(null);
    setError('');
    setPreferences((current) => ({ ...current, place: nextPlace }));
  }, []);

  const changeUnit = useCallback((nextUnit) => {
    setPreferences((current) => ({ ...current, unit: nextUnit }));
  }, []);

  const retry = useCallback(() => {
    setError('');
    setRevision((value) => value + 1);
  }, []);

  const locateUser = useCallback(() => {
    if (!navigator.geolocation) {
      setError('Location services are not available in this browser.');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocating(false);
        selectPlace({
          id: 'current-location',
          name: 'My location',
          countryCode: '',
          latitude: coords.latitude,
          longitude: coords.longitude,
        });
      },
      (locationError) => {
        setLocating(false);
        const message = locationError.code === 1
          ? 'Location permission was denied. Allow location access in your browser and retry.'
          : locationError.code === 3
            ? 'Your location could not be determined in time. Please retry.'
            : 'We could not determine your location. Please retry.';
        setError(message);
      },
      { enableHighAccuracy: false, timeout: 12000, maximumAge: 60000 },
    );
  }, [selectPlace]);

  const tone = useMemo(
    () => weather ? getAmbientTone(weather.current.code, weather.current.isDay) : 'ambient-default',
    [weather],
  );
  const clockOffset = weather?.current.timezoneOffset ?? 0;

  return (
    <div className={`app-shell ${tone}`}>
      <div className="ambient-canvas" aria-hidden="true"><span /><span /><span /></div>
      <Header
        unit={unit}
        now={now}
        clockOffset={clockOffset}
        locating={locating}
        onUnitChange={changeUnit}
        onPlaceSelect={selectPlace}
        onLocate={locateUser}
      />
      {error && <ErrorBanner message={error} onRetry={retry} onDismiss={() => setError('')} />}
      <main className="dashboard-content">
        <QuickCities selectedPlace={place} onPlaceSelect={selectPlace} />
        {loading && !weather ? (
          <SkeletonLoader />
        ) : !weather ? (
          <section className="empty-state">
            <span className="empty-icon"><CloudSun size={38} /></span>
            <h1>Your forecast is taking a breather</h1>
            <p>{error || 'We could not load weather for this location.'}</p>
            <button className="primary-button" onClick={retry}>Try again</button>
          </section>
        ) : (
          <>
            <div className="welcome-line"><div><span className="welcome-dot" /> GLOBAL WEATHER, RIGHT NOW</div><span><MapPin size={13} /> {place.name}</span></div>
            <div className="dashboard-grid">
              <div className="left-column">
                <CurrentWeather place={place} weather={weather} unit={unit} now={now} />
                <WeatherDetails weather={weather} unit={unit} />
              </div>
              <aside className="right-column">
                <HourlyForecast weather={weather} unit={unit} timezoneOffset={clockOffset} />
                <DailyForecast weather={weather} unit={unit} />
              </aside>
            </div>
            <footer className="dashboard-footer"><span>Weather around the world, in your time.</span><span>Weather data by <a href="https://openweathermap.org/" target="_blank" rel="noreferrer">OpenWeather</a></span></footer>
          </>
        )}
      </main>
    </div>
  );
}

function getAmbientTone(condition, isDay) {
  const value = String(condition || '').toLowerCase();
  if (!isDay) return 'ambient-night';
  if (value.includes('snow')) return 'ambient-snow';
  if (value.includes('rain') || value.includes('thunder') || value.includes('drizzle')) return 'ambient-rain';
  if (value.includes('clear')) return 'ambient-sunny';
  return 'ambient-cloudy';
}
