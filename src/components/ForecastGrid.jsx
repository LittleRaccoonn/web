import { formatDay } from "../utils/format.js";

export default function ForecastGrid({ daily }) {
  if (!daily?.time?.length) return null;

  const { time, temperature_2m_max: tMax, temperature_2m_min: tMin, precipitation_sum: rain } = daily;

  return (
    <div className="grid" role="list">
      {time.map((date, i) => (
        <div key={date} className="day" role="listitem">
          <div className="topline">
            <span className="badge">{formatDay(date)}</span>
            <span className="temp">
              {Math.round(tMax[i])}° / {Math.round(tMin[i])}°
            </span>
          </div>
          <div className="muted">Precipitation: {rain?.[i] ?? 0} mm</div>
        </div>
      ))}
    </div>
  );
}
