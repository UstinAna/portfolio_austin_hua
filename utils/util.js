// ---- Date helpers ----

// Normalize a date to midnight so day-counts are calendar-accurate,
// not affected by hours/minutes.
function stripTime(d) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

// Whole number of days between two Date objects (b - a). Positive if b is after a.
function daysBetween(a, b) {
  const MS_PER_DAY = 24 * 60 * 60 * 1000;
  const diff = stripTime(b).getTime() - stripTime(a).getTime();
  return Math.round(diff / MS_PER_DAY);
}

function formatDate(d) {
  const pad = n => (n < 10 ? '0' + n : '' + n);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// Human label for how many days away an event is, e.g. "3 days left" / "5 days ago" / "today"
function describeOffset(days) {
  if (days === 0) return '就是今天';
  if (days > 0) return `还有 ${days} 天`;
  return `已过去 ${Math.abs(days)} 天`;
}

// ---- Geo helpers ----

// Haversine distance in meters between two lat/lng points.
function distanceMeters(lat1, lng1, lat2, lng2) {
  const R = 6371000; // Earth radius in meters
  const toRad = deg => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function formatDistance(meters) {
  if (meters < 1000) return `${Math.round(meters)}米`;
  return `${(meters / 1000).toFixed(1)}公里`;
}

module.exports = {
  daysBetween,
  formatDate,
  describeOffset,
  distanceMeters,
  formatDistance
};
