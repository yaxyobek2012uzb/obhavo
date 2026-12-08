import { Droplets } from 'lucide-react';
import { formatDay, getWeatherInfo } from '../utils/weatherHelpers.js';

export default function DailyForecast({ weather, unit }) {
  const days = weather.daily;
  const temperatureUnit = unit === 'celsius' ? '°C' : '°F';
  const allLow = Math.min(...days.map((day) => day.low));
  const allHigh = Math.max(...days.map((day) => day.high));
  const range = Math.max(allHigh - allLow, 1);

  return (
    <section className="daily-section">
      <div className="section-heading">
        <div><span className="eyebrow">THE DAYS AHEAD</span><h2>5-day forecast</h2></div>
        <span className="week-label">LOCAL TIME</span>
      </div>
      <div className="daily-card glass-card">
        {days.map((day, index) => {
          const info = getWeatherInfo(day.code, true);
          const { Icon } = info;
          const left = ((day.low - allLow) / range) * 100;
          const width = Math.max(6, ((day.high - day.low) / range) * 100);
          return (
            <div className={`daily-row ${index === 0 ? 'today' : ''}`} key={day.date}>
              <span className="daily-day">{index === 0 ? 'Today' : formatDay(day.date)}</span>
              <span className={`daily-icon condition-${info.tone}`}><Icon size={20} strokeWidth={1.8} /></span>
              <span className="daily-rain"><Droplets size={12} />{day.precipitation ?? 0}%</span>
              <span className="daily-description">{day.description}</span>
              <span className="daily-low">{Math.round(day.low)}°</span>
              <div className="temp-range" aria-label={`Low ${Math.round(day.low)} degrees, high ${Math.round(day.high)} degrees`}>
                <span className="temp-range-fill" style={{ left: `${left}%`, width: `${width}%` }} />
              </div>
              <span className="daily-high">{Math.round(day.high)}°</span>
            </div>
          );
        })}
        <div className="daily-footnote">Forecast temperatures in {temperatureUnit}</div>
      </div>
    </section>
  );
}
