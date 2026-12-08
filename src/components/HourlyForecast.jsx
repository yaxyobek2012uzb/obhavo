import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Droplets } from 'lucide-react';
import { formatHour, getWeatherInfo } from '../utils/weatherHelpers.js';

export default function HourlyForecast({ weather, unit, timezoneOffset }) {
  const scroller = useRef(null);
  const drag = useRef(null);
  const [active, setActive] = useState(0);
  const hours = weather.hourly;
  const tempUnit = unit === 'celsius' ? '°C' : '°F';

  function scroll(direction) {
    scroller.current?.scrollBy({ left: direction * 240, behavior: 'smooth' });
  }

  function startDrag(event) {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    drag.current = { startX: event.clientX, scrollLeft: scroller.current.scrollLeft, moved: false };
    scroller.current.setPointerCapture(event.pointerId);
  }

  function moveDrag(event) {
    if (!drag.current || !scroller.current) return;
    const delta = event.clientX - drag.current.startX;
    if (Math.abs(delta) > 4) drag.current.moved = true;
    if (drag.current.moved) scroller.current.scrollLeft = drag.current.scrollLeft - delta;
  }

  function endDrag() {
    if (!drag.current) return;
    if (drag.current.moved) {
      window.setTimeout(() => { drag.current = null; }, 0);
    } else {
      drag.current = null;
    }
  }

  return (
    <section className="hourly-section">
      <div className="section-heading">
        <div><span className="eyebrow">3-HOUR INTERVALS</span><h2>Upcoming forecast</h2></div>
        <div className="scroll-controls">
          <button aria-label="Scroll hourly forecast left" onClick={() => scroll(-1)}><ChevronLeft size={17} /></button>
          <button aria-label="Scroll hourly forecast right" onClick={() => scroll(1)}><ChevronRight size={17} /></button>
        </div>
      </div>
      <div className="hourly-card glass-card">
        <div
          className="hourly-scroll"
          ref={scroller}
          onPointerDown={startDrag}
          onPointerMove={moveDrag}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onClickCapture={(event) => {
            if (drag.current?.moved) {
              event.preventDefault();
              event.stopPropagation();
              drag.current = null;
            }
          }}
          onScroll={() => {
            if (!scroller.current) return;
            setActive(Math.min(hours.length - 1, Math.round(scroller.current.scrollLeft / 91)));
          }}
        >
          {hours.map((hour, index) => {
            const info = getWeatherInfo(hour.code, true);
            const { Icon } = info;
            return (
              <button
                className={`hour-item ${active === index ? 'selected' : ''}`}
                key={hour.time}
                onClick={() => setActive(index)}
                aria-pressed={active === index}
              >
                <span className="hour-time">{formatHour(hour.time, timezoneOffset)}</span>
                <Icon className={`hour-icon condition-${info.tone}`} size={25} strokeWidth={1.7} />
                <span className="hour-temp">{Math.round(hour.temperature)}{tempUnit}</span>
                <span className="hour-rain"><Droplets size={12} />{hour.precipitation ?? 0}%</span>
              </button>
            );
          })}
        </div>
        <div className="hourly-fade" aria-hidden="true" />
      </div>
      <div className="hourly-pagination" aria-hidden="true"><span style={{ left: `${Math.min(82, (active / Math.max(hours.length - 1, 1)) * 82)}%` }} /></div>
    </section>
  );
}
