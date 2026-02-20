import { useEffect, useMemo, useState } from "react";
import { fetchDailyForecast, searchLocations } from "./api/openMeteo.js";
import ForecastGrid from "./components/ForecastGrid.jsx";
import { clampText } from "./utils/format.js";
import MainWeather from "./components/MainWeather.jsx";

export default function App() {
  const [city, setCity] = useState("Bishkek");
  const [locations, setLocations] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [forecast, setForecast] = useState(null);

  const [loadingLoc, setLoadingLoc] = useState(false);
  const [loadingFc, setLoadingFc] = useState(false);
  const [error, setError] = useState("");

  const selected = useMemo(() => {
    return locations.find((l) => String(l.id) === String(selectedId)) || null;
  }, [locations, selectedId]);

  async function handleSearch() {
    const q = city.trim();
    if (!q) return;

    const controller = new AbortController();

    try {
      setError("");
      setLoadingLoc(true);
      setLocations([]);
      setSelectedId("");
      setForecast(null);

      const results = await searchLocations(q, controller.signal);
      setLocations(results);

      if (results.length) {
        setSelectedId(String(results[0].id));
      } else {
        setError("No locations found");
      }
    } catch (e) {
      setError(e?.message || "Unknown error");
    } finally {
      setLoadingLoc(false);
    }
  }

  useEffect(() => {
    if (!selected) return;

    const controller = new AbortController();

    (async () => {
      try {
        setError("");
        setLoadingFc(true);
        const data = await fetchDailyForecast(
          { latitude: selected.latitude, longitude: selected.longitude, timezone: selected.timezone },
          controller.signal
        );
        setForecast(data);
      } catch (e) {
        if (e?.name !== "AbortError") setError(e?.message || "Unknown error");
      } finally {
        setLoadingFc(false);
      }
    })();

    return () => controller.abort();
  }, [selected?.id]);

  return (
    <>
      <MainWeather />

      <div className="container">
      <div className="card">
        <div className="header">
          <h1>Weather Forecast</h1>
          <span className="badge">Open-Meteo API</span>
        </div>

        <p className="muted">
          Enter a city, select a matching location, and view a 7-day daily forecast (max/min temperature and precipitation).
        </p>

        <div className="row">
          <input
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="City (e.g., Bishkek, London, Tokyo)"
            aria-label="City"
          />
          <button type="button" onClick={handleSearch} disabled={loadingLoc}>
            {loadingLoc ? "Searching…" : "Search"}
          </button>

          <select
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            disabled={!locations.length}
            aria-label="Select location"
          >
            {locations.length ? (
              locations.map((l) => (
                <option key={l.id} value={String(l.id)}>
                  {clampText(`${l.name}, ${l.country}${l.admin1 ? `, ${l.admin1}` : ""}`)}
                </option>
              ))
            ) : (
              <option value="">No locations</option>
            )}
          </select>
        </div>

        {error && <p className="error">Error: {error}</p>}

        {selected && (
          <p className="muted">
            Selected: <strong>{selected.name}</strong> ({selected.latitude.toFixed(2)}, {selected.longitude.toFixed(2)})
          </p>
        )}

        {loadingFc && <p className="muted">Loading forecast…</p>}

        {!loadingFc && forecast?.daily && <ForecastGrid daily={forecast.daily} />}
      </div>
      </div>
    </>
  );
}
