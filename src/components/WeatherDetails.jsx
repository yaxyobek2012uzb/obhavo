import { Compass, Droplets, Eye, Gauge, Sunrise, Sunset, Wind } from 'lucide-react';
import { formatClock, getDewPoint, getWindDirection } from '../utils/weatherHelpers.js';

function DetailCard({ icon: Icon, label, value, unit, helper, children, iconClass = '' }) {
  return (
    <article className="detail-card glass-card">
      <div className="detail-heading"><span className={`detail-icon ${iconClass}`}><Icon size={17} /></span><span>{label}</span></div>
      <div className="detail-value">{value}<small>{unit}</small></div>
      {children || <div className="detail-helper">{helper}</div>}
    </article>
  );
}

function GaugeBar({ value, max = 100 }) {
  return <div className="gauge-track"><span style={{ width: `${Math.min(100, Math.max(0, (value / max) * 100))}%` }} /></div>;
}

export default function WeatherDetails({ weather, unit }) {
  const { current } = weather;
  const isCelsius = unit === 'celsius';
  const windValue = isCelsius ? current.windSpeed * 3.6 : current.windSpeed;
  const windUnit = isCelsius ? 'km/h' : 'mph';
  const visibilityValue = current.visibility == null
    ? '—'
    : isCelsius
      ? (current.visibility / 1000).toFixed(1)
      : (current.visibility / 1609.344).toFixed(1);
  const visibilityUnit = isCelsius ? 'km' : 'mi';
  const celsiusTemperature = isCelsius ? current.temperature : (current.temperature - 32) * 5 / 9;
  const dewPointCelsius = getDewPoint(celsiusTemperature, current.humidity);
  const dewPoint = isCelsius ? Math.round(dewPointCelsius) : Math.round(dewPointCelsius * 9 / 5 + 32);
  const sunrise = current.sunrise ? formatClock(new Date(current.sunrise * 1000), current.timezoneOffset) : '—';
  const sunset = current.sunset ? formatClock(new Date(current.sunset * 1000), current.timezoneOffset) : '—';
  const windLabel = `${getWindDirection(current.windDirection)} wind`;
  const unitSymbol = isCelsius ? '°C' : '°F';

  return (
    <section className="details-section">
      <div className="section-heading">
        <div><span className="eyebrow">LOCAL CONDITIONS</span><h2>Atmospheric details</h2></div>
      </div>
      <div className="details-grid">
        <DetailCard icon={Droplets} label="Humidity" value={current.humidity} unit="%" helper={current.humidity > 65 ? 'Humid conditions' : 'Comfortable humidity'} iconClass="icon-blue">
          <div className="detail-helper"><GaugeBar value={current.humidity} />{current.humidity > 65 ? 'Humid conditions' : 'Comfortable humidity'}</div>
        </DetailCard>
        <DetailCard icon={Wind} label="Wind speed" value={Math.round(windValue)} unit={windUnit} helper={windLabel} iconClass="icon-mint">
          <div className="wind-helper"><span className="wind-compass"><Compass size={13} style={{ transform: `rotate(${current.windDirection}deg)` }} /></span>{windLabel}</div>
        </DetailCard>
        <DetailCard icon={Eye} label="Visibility" value={visibilityValue} unit={visibilityUnit} helper="Horizontal visibility" iconClass="icon-violet">
          <div className="detail-helper">{current.visibility == null ? 'Not reported' : 'Horizontal visibility'}</div>
        </DetailCard>
        <DetailCard icon={Droplets} label="Cloud cover" value={current.clouds} unit="%" helper="Estimated dew point" iconClass="icon-amber">
          <div className="detail-helper"><GaugeBar value={current.clouds} /><span>Dew point {dewPoint}{unitSymbol} · UV unavailable</span></div>
        </DetailCard>
        <DetailCard icon={Gauge} label="Pressure" value={current.pressure} unit="hPa" helper="Sea-level atmospheric pressure" iconClass="icon-violet">
          <div className="pressure-indicator"><span className="pressure-dot" />Sea-level pressure</div>
        </DetailCard>
        <DetailCard icon={Sunrise} label="Sunrise & sunset" value={sunrise} unit="" helper="Local sunrise" iconClass="icon-amber">
          <div className="sun-detail"><Sunset size={13} /><span>{sunset}</span><small>local time</small></div>
        </DetailCard>
      </div>
    </section>
  );
}
