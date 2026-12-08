import { ArrowDown, ArrowUp, Clock3, MapPin, Sunrise, Sunset } from 'lucide-react';
import {
  formatClock,
  formatDate,
  formatOffset,
  getCountryName,
  getSunProgress,
  getWeatherInfo,
} from '../utils/weatherHelpers.js';

export default function CurrentWeather({ place, weather, unit, now }) {
  const { current, daily } = weather;
  const info = getWeatherInfo(current.code, current.isDay);
  const { Icon } = info;
  const today = daily[0] || { high: current.temperature, low: current.temperature };
  const time = formatClock(now, current.timezoneOffset, true);
  const date = formatDate(now, current.timezoneOffset);
  const offset = formatOffset(current.timezoneOffset);
  const localEpoch = now.getTime() / 1000;
  const isDay = current.sunrise && current.sunset
    ? localEpoch >= current.sunrise && localEpoch < current.sunset
    : current.isDay;
  const sunrise = current.sunrise ? formatClock(new Date(current.sunrise * 1000), current.timezoneOffset) : '—';
  const sunset = current.sunset ? formatClock(new Date(current.sunset * 1000), current.timezoneOffset) : '—';
  const progress = getSunProgress(now, current.sunrise, current.sunset);
  const unitSymbol = unit === 'celsius' ? '°C' : '°F';

  return (
    <section className={`current-card weather-${info.tone}`} aria-label="Current weather and local clock">
      <div className="hero-atmosphere" aria-hidden="true" />
      <div className="hero-topline">
        <div className="location-line"><MapPin size={15} /><span>{place.name}, {getCountryName(place.countryCode)}</span></div>
        <div className={`day-night-pill ${isDay ? 'is-day' : 'is-night'}`}>{isDay ? '☼' : '☾'} {isDay ? 'DAY' : 'NIGHT'}</div>
      </div>
      <div className="hero-main">
        <div className="hero-copy">
          <p className="hero-date">{date}</p>
          <div className="hero-temp">{Math.round(current.temperature)}<span>{unitSymbol}</span></div>
          <div className="hero-condition">{info.label}</div>
          <div className="hero-feels">Feels like <strong>{Math.round(current.feelsLike)}{unitSymbol}</strong></div>
        </div>
        <div className="hero-weather-clock">
          <div className="hero-illustration" aria-hidden="true">
            <div className="weather-icon-halo"><Icon className="weather-main-icon" strokeWidth={1.2} /></div>
          </div>
          <div className="city-clock-card">
            <div className="clock-card-caption"><Clock3 size={13} /> LOCAL TIME</div>
            <time className="city-clock-time">{time}</time>
            <div className="clock-card-date">{date}</div>
            <span className="utc-offset">{offset}</span>
          </div>
        </div>
      </div>
      <div className="hero-bottom">
        <div className="high-low">
          <span><ArrowUp size={14} /> H:<b>{Math.round(today.high)}{unitSymbol}</b></span>
          <span><ArrowDown size={14} /> L:<b>{Math.round(today.low)}{unitSymbol}</b></span>
        </div>
        <div className="sun-track">
          <div className="sun-times"><span><Sunrise size={15} />{sunrise}</span><span>{sunset}<Sunset size={15} /></span></div>
          <div className="sun-rail"><span style={{ left: `${progress}%` }} /></div>
          <div className="sun-labels"><span>Sunrise</span><span>Sunset</span></div>
        </div>
      </div>
    </section>
  );
}
