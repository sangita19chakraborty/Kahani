import { CITIES } from '../data/cities'

const R = 6371
const rad = (d) => (d * Math.PI) / 180
/** Great-circle distance in km. */
export function distanceKm(a, b) {
  const dLat = rad(b.lat - a.lat)
  const dLng = rad(b.lng - a.lng)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

export function formatDistance(km) {
  if (km == null) return ''
  if (km < 1) return `${Math.max(1, Math.round(km * 10) * 100)} m`
  if (km < 10) return `${km.toFixed(1)} km`
  return `${Math.round(km).toLocaleString('en-US')} km`
}

/** Nearest sample city to a coordinate → { city, km }. */
export function nearestCity(point) {
  return CITIES.map((city) => ({ city, km: distanceKm(point, city) })).sort((a, b) => a.km - b.km)[0]
}
