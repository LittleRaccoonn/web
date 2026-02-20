export function formatDay(isoDate) {
  const d = new Date(isoDate + "T00:00:00");
  return d.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
}

export function clampText(s, max = 48) {
  if (!s) return "";
  return s.length > max ? s.slice(0, max - 1) + "…" : s;
}
