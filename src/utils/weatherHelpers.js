import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  Moon,
  Sun,
  SunDim,
} from 'lucide-react';

export function getWeatherInfo(condition, isDay = true) {
  const value = String(condition || '').toLowerCase();
  if (value.includes('thunder')) return { label: 'Thunderstorm', Icon: CloudLightning, tone: 'stormy' };
  if (value.includes('snow')) return { label: 'Snow', Icon: CloudSnow, tone: 'snowy' };
  if (value.includes('drizzle')) return { label: 'Drizzle', Icon: CloudDrizzle, tone: 'rainy' };
  if (value.includes('rain')) return { label: 'Rain', Icon: CloudRain, tone: 'rainy' };
  if (value.includes('mist') || value.includes('fog') || value.includes('haze') || value.includes('smoke')) {
    return { label: 'Misty', Icon: CloudFog, tone: 'cloudy' };
  }
  if (value.includes('cloud')) return { label: value.includes('few') ? 'Partly cloudy' : 'Cloudy', Icon: Cloud, tone: 'cloudy' };
  if (value.includes('clear')) return { label: 'Clear sky', Icon: isDay ? Sun : Moon, tone: isDay ? 'sunny' : 'night' };
  return { label: 'Variable conditions', Icon: isDay ? SunDim : Moon, tone: isDay ? 'sunny' : 'night' };
}

function shiftedDate(date, timezoneOffsetSeconds = 0) {
  return new Date(date.getTime() + timezoneOffsetSeconds * 1000);
}

export function formatClock(date, timezoneOffsetSeconds = 0, withSeconds = false) {
  return new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    second: withSeconds ? '2-digit' : undefined,
    hourCycle: 'h23',
    timeZone: 'UTC',
  }).format(shiftedDate(date, timezoneOffsetSeconds));
}

export function formatDate(date, timezoneOffsetSeconds = 0, options = {}) {
  return new Intl.DateTimeFormat('en', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
    ...options,
  }).format(shiftedDate(date, timezoneOffsetSeconds));
}

export function formatHour(timestamp, timezoneOffsetSeconds = 0) {
  return formatClock(new Date(timestamp * 1000), timezoneOffsetSeconds);
}

export function formatDay(dateString) {
  return new Intl.DateTimeFormat('en', {
    weekday: 'short',
    timeZone: 'UTC',
  }).format(new Date(`${dateString}T12:00:00Z`));
}

export function formatOffset(timezoneOffsetSeconds = 0) {
  const totalMinutes = Math.round(timezoneOffsetSeconds / 60);
  const sign = totalMinutes < 0 ? '−' : '+';
  const absolute = Math.abs(totalMinutes);
  const hours = Math.floor(absolute / 60);
  const minutes = absolute % 60;
  return `UTC${sign}${hours}${minutes ? `:${String(minutes).padStart(2, '0')}` : ''}`;
}

export function getCountryName(countryCode) {
  if (!countryCode) return '';
  try {
    return new Intl.DisplayNames(['en'], { type: 'region' }).of(countryCode) || countryCode;
  } catch {
    return countryCode;
  }
}

export function getCountryFlag(countryCode) {
  if (!/^[A-Z]{2}$/.test(countryCode || '')) return '🌍';
  return String.fromCodePoint(...[...countryCode].map((letter) => letter.charCodeAt(0) + 127397));
}

export function getWindDirection(degrees) {
  if (!Number.isFinite(degrees)) return '—';
  return ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round(degrees / 45) % 8];
}

export function getDewPoint(temperature, humidity) {
  const humidityRatio = Math.max(1, Math.min(100, humidity)) / 100;
  const a = 17.625;
  const b = 243.04;
  const gamma = (a * temperature) / (b + temperature) + Math.log(humidityRatio);
  return (b * gamma) / (a - gamma);
}

export function getSunProgress(now, sunrise, sunset) {
  if (!sunrise || !sunset || sunset <= sunrise) return 0;
  const current = now.getTime() / 1000;
  if (current <= sunrise) return 0;
  if (current >= sunset) return 100;
  return ((current - sunrise) / (sunset - sunrise)) * 100;
}

