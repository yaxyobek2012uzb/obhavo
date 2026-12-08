import { ArrowUpRight, Globe2 } from 'lucide-react';
import { getCountryFlag } from '../utils/weatherHelpers.js';

const QUICK_CITIES = [
  { name: 'Tashkent', countryCode: 'UZ', latitude: 41.2995, longitude: 69.2401 },
  { name: 'Tokyo', countryCode: 'JP', latitude: 35.6762, longitude: 139.6503 },
  { name: 'London', countryCode: 'GB', latitude: 51.5072, longitude: -0.1276 },
  { name: 'New York', countryCode: 'US', latitude: 40.7128, longitude: -74.006 },
  { name: 'Dubai', countryCode: 'AE', latitude: 25.2048, longitude: 55.2708 },
  { name: 'Paris', countryCode: 'FR', latitude: 48.8566, longitude: 2.3522 },
  { name: 'Seoul', countryCode: 'KR', latitude: 37.5665, longitude: 126.978 },
  { name: 'Istanbul', countryCode: 'TR', latitude: 41.0082, longitude: 28.9784 },
];

export default function QuickCities({ selectedPlace, onPlaceSelect }) {
  return (
    <nav className="quick-cities" aria-label="Quick access world cities">
      <div className="quick-cities-label"><Globe2 size={14} /><span>WORLD CITIES</span></div>
      <div className="quick-city-list">
        {QUICK_CITIES.map((city) => {
          const selected = city.name === selectedPlace.name && city.countryCode === selectedPlace.countryCode;
          return (
            <button
              className={`quick-city ${selected ? 'quick-city-active' : ''}`}
              key={city.countryCode}
              onClick={() => onPlaceSelect({ ...city, id: `${city.name}-${city.countryCode}` })}
              aria-current={selected ? 'location' : undefined}
            >
              <span>{getCountryFlag(city.countryCode)}</span>
              <span>{city.name}</span>
              <small>{city.countryCode}</small>
              <ArrowUpRight size={12} className="quick-city-arrow" />
            </button>
          );
        })}
      </div>
    </nav>
  );
}
