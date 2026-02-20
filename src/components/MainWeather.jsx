import React, { useEffect, useState } from "react";
import "../styles_main.css";

const BG_IMAGES = {
  thunder: '/photo/Гроза.Webp',
  rain: '/photo/Ливневый дождь.jpg',
  snow: '/photo/Легкий снег.jpg',
  clear: '/photo/ясно, погода.jpg',
  cloudy: '/photo/Переменная облачность.jpg',
  fog: '/photo/Туман.jpg',
  fallback: '/photo/Сильный снег.jpg'
};

const WEATHER = {
  0: { text: "CLEAR SKY" },
  1: { text: "MAINLY CLEAR" },
  2: { text: "PARTLY CLOUDY" },
  3: { text: "OVERCAST" },
  45: { text: "FOG" },
  48: { text: "DEPOSITING RIME FOG" },
  51: { text: "LIGHT DRIZZLE" },
  53: { text: "MODERATE DRIZZLE" },
  55: { text: "DENSE DRIZZLE" },
  61: { text: "SLIGHT RAIN" },
  63: { text: "MODERATE RAIN" },
  65: { text: "HEAVY RAIN" },
  71: { text: "SLIGHT SNOW" },
  73: { text: "MODERATE SNOW" },
  75: { text: "HEAVY SNOW" },
  80: { text: "SLIGHT RAIN SHOWERS" },
  95: { text: "THUNDERSTORM" }
};

function formatHour(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
}

export default function MainWeather() {
  const [city, setCity] = useState('Bishkek');
  const [current, setCurrent] = useState(null);
  const [place, setPlace] = useState({ name: 'Bishkek', country: '' });
  const [hourly, setHourly] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [bgSrc, setBgSrc] = useState(BG_IMAGES.fallback);

  useEffect(() => {
    loadWeatherData(city);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function loadWeatherData(q) {
    try {
      setLoading(true);
      setError('');

      const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=1&language=en&format=json`;
      const geoRes = await fetch(geoUrl);
      if (!geoRes.ok) throw new Error('Geocoding error');
      const geoData = await geoRes.json();
      const p = geoData?.results?.[0];
      if (!p) throw new Error('City not found');
      setPlace({ name: p.name, country: p.country || '' });

      const wUrl = `https://api.open-meteo.com/v1/forecast?latitude=${p.latitude}&longitude=${p.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&hourly=temperature_2m,weather_code,relativehumidity_2m,windspeed_10m&timezone=auto`;
      const wRes = await fetch(wUrl);
      if (!wRes.ok) throw new Error('Weather data error');
      const wData = await wRes.json();

      setCurrent(wData.current || null);
      setHourly(wData.hourly || null);
      setCity(q);

      const code = wData.current?.weather_code;
      chooseBackground(code);
    } catch (e) {
      console.error(e);
      setError(e?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  function chooseBackground(code) {
    let src = BG_IMAGES.fallback;
    if ([95, 96, 99].includes(code)) src = BG_IMAGES.thunder;
    else if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) src = BG_IMAGES.rain;
    else if ((code >= 71 && code <= 77) || (code >= 85 && code <= 86)) src = BG_IMAGES.snow;
    else if (code === 45 || code === 48) src = BG_IMAGES.fog;
    else if (code === 0) src = BG_IMAGES.clear;
    else if ([1,2,3].includes(code)) src = BG_IMAGES.cloudy;
    setBgSrc(src);
  }

  function handleSubmit(e) {
    e.preventDefault();
    const q = city?.trim();
    if (!q) return setError('Please enter a city name');
    loadWeatherData(q);
  }

  return (
    <main className="home-desktop">
      <div className="bg-weather" role="img" aria-label="Weather background image">
        <img className="img" src={bgSrc} alt="Weather background" />
      </div>
      <div className="bg-blur" aria-hidden="true"></div>

      <section className="main-weather-display">
        <div className="temperature-display">
          <span className="text-wrapper" id="currentTemp">{current?.temperature_2m != null ? Math.round(current.temperature_2m) + '°' : '—'}</span>
        </div>
        <div className="group">
          <h1 className="text-wrapper-2" id="cityName">{place.name}{place.country ? `, ${place.country}` : ''}</h1>
          <time className="p" id="currentDate">{new Date().toLocaleString('ru-RU', { hour: '2-digit', minute: '2-digit', weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' })}</time>
        </div>
      </section>

      <aside className="sidebar">
        <form className="search-form" role="search" aria-label="Search location" onSubmit={handleSubmit}>
          <label htmlFor="location-search" className="visually-hidden">Search Location</label>
          <input
            id="location-search"
            className="search-input"
            placeholder="Search Location..."
            value={city}
            onChange={(e) => setCity(e.target.value)}
            aria-label="Search Location"
          />
          <button type="submit" className="search-button" aria-label="Search">Search</button>
        </form>

        <section className="weather-details-section">
          <h2 className="text-wrapper-4">Weather Details...</h2>
          <div className="frame">
            <p className="thunderstorm-with" id="weatherDescription">{WEATHER[current?.weather_code]?.text || '—'}</p>
            <div className="weather-detail-item group-4">
              <div className="group-5">
                <span className="text-wrapper-9">Temp max</span>
                <span className="text-wrapper-10" id="tempMax">{current?.temperature_2m != null ? Math.round(current.temperature_2m) + '°' : '—'}</span>
              </div>
            </div>
            <div className="weather-detail-item group-4">
              <div className="group-5">
                <span className="text-wrapper-9">Temp min</span>
                <span className="text-wrapper-10" id="tempMin">{current?.temperature_2m != null ? Math.round(current.temperature_2m) + '°' : '—'}</span>
              </div>
            </div>

            <div className="weather-detail-item group-6">
              <div className="group-7">
                <span className="text-wrapper-11">Humidity</span>
                <span className="text-wrapper-12" id="humidity">{current?.relative_humidity_2m != null ? Math.round(current.relative_humidity_2m) + '%' : '—'}</span>
              </div>
            </div>

            <div className="weather-detail-item group-8">
              <div className="group-9">
                <span className="text-wrapper-13">Cloudy</span>
                <span className="text-wrapper-12" id="cloudiness">{current?.weather_code != null ? (current.weather_code >=2 && current.weather_code <=3 ? '86%' : current.weather_code===1 ? '25%' : '15%') : '—'}</span>
              </div>
            </div>

            <div className="weather-detail-item group-10">
              <div className="group-11">
                <span className="text-wrapper-14">Wind</span>
                <span className="text-wrapper-15" id="windSpeed">{current?.wind_speed_10m != null ? Math.round(current.wind_speed_10m) + ' km/h' : '—'}</span>
              </div>
            </div>
          </div>
        </section>

        <section className="forecast-section">
          <h2 className="text-wrapper-5" style={{marginTop:16}}>Today's Weather Forecast...</h2>
          <div className="hourly-scroll" id="hourlyContainer" aria-label="Hourly forecast">
            {hourly && Array.isArray(hourly.time) ? (() => {
              const times = hourly.time;
              const temps = hourly.temperature_2m;
              const codes = hourly.weather_code;
              const now = new Date();
              let start = times.findIndex(t => new Date(t) >= now);
              if (start < 0) start = 0;
              const count = Math.min(24, times.length - start);
              return Array.from({length: count}).map((_, i) => {
                const idx = start + i;
                return (
                  <div key={idx} className="hourly-item">
                    <div className="hour">{formatHour(times[idx])}</div>
                    <div className="temp">{temps[idx] != null ? Math.round(temps[idx]) + '°' : '—'}</div>
                    <div className="desc">{WEATHER[codes?.[idx]]?.text || ''}</div>
                  </div>
                );
              });
            })() : <div style={{padding:12}}>No hourly data</div>}
          </div>
        </section>
      </aside>

      {loading && <div id="loader" className="loader">Loading...</div>}
      {error && <div id="error" className="error">{error}</div>}
    </main>
  );
}
