import { useEffect, useRef, useState } from 'react';
import { CloudSun, LocateFixed, MapPin, Search, X } from 'lucide-react';
import { searchCities } from '../api/weatherService.js';
import { formatClock, formatOffset, getCountryFlag } from '../utils/weatherHelpers.js';

export default function Header({
  unit,
  now,
  clockOffset,
  locating,
  onUnitChange,
  onPlaceSelect,
  onLocate,
}) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const wrapperRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setSearchError('');
      setSearching(false);
      return undefined;
    }

    const controller = new AbortController();
    setSearching(true);
    setSearchError('');
    const timer = window.setTimeout(async () => {
      try {
        setResults(await searchCities(trimmed, controller.signal));
        setActiveIndex(0);
      } catch (error) {
        if (!controller.signal.aborted) {
          setResults([]);
          setSearchError(error.message || 'City search is unavailable. Please try again.');
        }
      } finally {
        if (!controller.signal.aborted) setSearching(false);
      }
    }, 300);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  useEffect(() => {
    function handleOutsideClick(event) {
      if (!wrapperRef.current?.contains(event.target)) setOpen(false);
    }
    function handleShortcut(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
    }
    document.addEventListener('pointerdown', handleOutsideClick);
    document.addEventListener('keydown', handleShortcut);
    return () => {
      document.removeEventListener('pointerdown', handleOutsideClick);
      document.removeEventListener('keydown', handleShortcut);
    };
  }, []);

  function choosePlace(result) {
    onPlaceSelect(result);
    setQuery('');
    setResults([]);
    setOpen(false);
    inputRef.current?.blur();
  }

  function handleSearchKeyDown(event) {
    if (event.key === 'Escape') {
      setOpen(false);
      return;
    }
    if (event.key === 'ArrowDown' && results.length) {
      event.preventDefault();
      setActiveIndex((index) => (index + 1) % results.length);
    }
    if (event.key === 'ArrowUp' && results.length) {
      event.preventDefault();
      setActiveIndex((index) => (index - 1 + results.length) % results.length);
    }
    if (event.key === 'Enter' && results[activeIndex]) {
      event.preventDefault();
      choosePlace(results[activeIndex]);
    }
  }

  function submitSearch(event) {
    event.preventDefault();
    if (results[activeIndex]) {
      choosePlace(results[activeIndex]);
      return;
    }
    setOpen(true);
    inputRef.current?.focus();
  }

  const selectedTime = formatClock(now, clockOffset, true);

  return (
    <header className="topbar">
      <a className="brand" href="#" aria-label="Weatherly Global home">
        <span className="brand-mark"><CloudSun size={21} strokeWidth={2.2} /></span>
        <span>weatherly<span className="brand-global"> global</span><span className="brand-period">.</span></span>
      </a>

      <div className="header-controls">
        <div className="search-wrap" ref={wrapperRef}>
          <form className="search-box" onSubmit={submitSearch}>
            <button type="submit" className="search-submit" aria-label="Search city results"><Search size={16} aria-hidden="true" /></button>
            <input
              ref={inputRef}
              aria-label="Search any city or country"
              aria-autocomplete="list"
              aria-expanded={open && query.trim().length >= 2}
              aria-controls="global-city-results"
              placeholder="Search any city..."
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setOpen(true);
              }}
              onFocus={() => setOpen(true)}
              onKeyDown={handleSearchKeyDown}
            />
            {query ? (
              <button className="search-clear" type="button" aria-label="Clear city search" onClick={() => {
                setQuery('');
                setResults([]);
                inputRef.current?.focus();
              }}><X size={14} /></button>
            ) : <kbd>⌘ K</kbd>}
          </form>
          {open && query.trim().length >= 2 && (
            <div className="search-results" role="listbox" id="global-city-results" aria-label="Global city search results">
              {searching && <div className="search-hint">Searching cities worldwide…</div>}
              {!searching && searchError && <div className="search-hint">{searchError}</div>}
              {!searching && !searchError && results.length === 0 && <div className="search-hint">No places found</div>}
              {!searching && results.map((result, index) => (
                <button
                  className={`search-result ${activeIndex === index ? 'result-active' : ''}`}
                  key={result.id}
                  role="option"
                  aria-selected={activeIndex === index}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => choosePlace(result)}
                >
                  <span className="result-flag">{getCountryFlag(result.countryCode)}</span>
                  <span className="result-copy">
                    <strong>{result.name}</strong>
                    <small>{[result.admin, result.countryCode].filter(Boolean).join(' · ')}</small>
                  </span>
                  <MapPin size={14} className="result-map-pin" />
                </button>
              ))}
            </div>
          )}
        </div>

        <button className={`location-button ${locating ? 'is-locating' : ''}`} onClick={onLocate} disabled={locating} aria-label="Use my current location">
          <LocateFixed size={16} /><span>{locating ? 'Locating' : 'My location'}</span>
        </button>
        <div className="unit-toggle" role="group" aria-label="Temperature units">
          <button className={unit === 'celsius' ? 'active' : ''} onClick={() => onUnitChange('celsius')} aria-pressed={unit === 'celsius'}>°C</button>
          <button className={unit === 'fahrenheit' ? 'active' : ''} onClick={() => onUnitChange('fahrenheit')} aria-pressed={unit === 'fahrenheit'}>°F</button>
        </div>
        <div className="header-clock" aria-label={`Local time ${selectedTime}, ${formatOffset(clockOffset)}`}>
          <span className="clock-live-dot" />
          <time>{selectedTime}</time>
          <small>{formatOffset(clockOffset)}</small>
        </div>
      </div>
    </header>
  );
}
