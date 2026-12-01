import { MEMBERS } from '../data/members'
import { MEMBER_EXTRAS } from '../data/memberProfiles'
import { hashOf } from './tones'

const DAY = 86_400_000
const startOfDay = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x }
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

export const DATE_PRESETS = [
  { id: 'any', label: 'Any date' },
  { id: 'today', label: 'Today' },
  { id: 'week', label: 'Next 7 days' },
  { id: 'weekend', label: 'This weekend' },
  { id: 'month', label: 'Next 30 days' },
]
export const DISTANCE_OPTIONS = [
  { id: '5', label: 'Within 5 km' }, { id: '10', label: 'Within 10 km' }, { id: '25', label: 'Within 25 km' },
  { id: '50', label: 'Within 50 km' }, { id: '100', label: 'Within 100 km' }, { id: '500', label: 'Within 500 km' },
]
export const PRICE_OPTIONS = [{ id: 'free', label: 'Free' }, { id: 'paid', label: 'Paid' }]

/** Does an event fall in a date filter? `date` is a preset id or a YYYY-MM-DD day. */
export function matchesDate(ev, date, now = new Date()) {
  if (!date || date === 'any') return true
  const today = startOfDay(now)
  const s = startOfDay(ev.start)
  if (date === 'today') return s.getTime() === today.getTime()
  if (date === 'week') return s >= today && s < new Date(today.getTime() + 7 * DAY)
  if (date === 'month') return s >= today && s < new Date(today.getTime() + 30 * DAY)
  if (date === 'weekend') {
    const dow = today.getDay() // 0 Sun … 6 Sat
    const sat = new Date(today.getTime() + (dow === 0 ? -1 : 6 - dow) * DAY)
    const sun = new Date(sat.getTime() + DAY)
    return s.getTime() === sat.getTime() || s.getTime() === sun.getTime()
  }
  return iso(ev.start) === date
}

/** Apply every filter. `f`: { q, cats[], country, city, price, date, dist } ; events carry `distanceKm`. */
export function filterEvents(events, f) {
  const q = (f.q ?? '').trim().toLowerCase()
  return events.filter((ev) => {
    if (f.cats?.length && !f.cats.includes(ev.category)) return false
    if (f.country && f.country !== 'all' && ev.country !== f.country) return false
    if (f.city && f.city !== 'all' && ev.cityId !== f.city) return false
    if (f.price === 'free' && ev.price) return false
    if (f.price === 'paid' && !ev.price) return false
    if (!matchesDate(ev, f.date)) return false
    if (f.dist && f.dist !== 'any' && (ev.distanceKm == null || ev.distanceKm > Number(f.dist))) return false
    if (q && !`${ev.title} ${ev.venue} ${ev.city} ${ev.country} ${ev.description} ${ev.language}`.toLowerCase().includes(q)) return false
    return true
  })
}

export const formatPrice = (price) =>
  price ? new Intl.NumberFormat('en', { style: 'currency', currency: price.currency, maximumFractionDigits: price.amount % 1 ? 2 : 0 }).format(price.amount) : 'Free'

export const dateParts = (d) => ({
  weekday: d.toLocaleDateString('en-GB', { weekday: 'short' }),
  day: d.getDate(),
  month: d.toLocaleDateString('en-GB', { month: 'short' }),
})
export const fullDate = (d) => d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })
export const timeRange = (s, e) => {
  const t = (d) => d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
  return `${t(s)} – ${t(e)}`
}
/** "Today", "Tomorrow", "In 5 days". */
export function relativeDay(d, now = new Date()) {
  const n = Math.round((startOfDay(d) - startOfDay(now)) / DAY)
  return n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : n < 0 ? 'Past' : `In ${n} days`
}

/** Sample members who "are going" to an event: shared language / city first, then a stable shuffle. */
export function attendeesFor(ev, profile, limit = 6) {
  const mine = new Set(profile.favLanguages ?? [])
  return MEMBERS.map((m) => {
    const reasons = []
    let score = (hashOf(m.id + ev.id) % 100) / 100
    if (m.languages.includes(ev.language)) (score += 3), reasons.push(`Reads & watches in ${ev.language}`)
    if (m.place === ev.city) (score += 3), reasons.push(`Lives in ${ev.city}`)
    const shared = m.languages.find((l) => mine.has(l) && l !== 'English')
    if (shared) (score += 1), reasons.push(`You both like ${shared}`)
    const like = (MEMBER_EXTRAS[m.id]?.likes ?? []).find((l) => `${ev.title} ${ev.description}`.toLowerCase().includes(l.split(' ')[0].toLowerCase()))
    if (like) (score += 1.5), reasons.push(`Into ${like.toLowerCase()}`)
    return { member: m, score, reason: reasons[0] ?? 'Also going' }
  })
    .sort((a, b) => b.score - a.score)
    .slice(0, Math.min(limit, Math.max(2, ev.attending)))
}

const icsDate = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
/** A downloadable .ics so "add to calendar" works without any service. */
export function icsFor(ev) {
  const esc = (s) => String(s).replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n')
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Kahani//Sample events//EN', 'BEGIN:VEVENT', `UID:${ev.id}@kahani.sample`,
    `DTSTAMP:${icsDate(new Date())}`, `DTSTART:${icsDate(ev.start)}`, `DTEND:${icsDate(ev.end)}`, `SUMMARY:${esc(ev.title)}`,
    `LOCATION:${esc(`${ev.venue}, ${ev.address}`)}`, `DESCRIPTION:${esc(`${ev.description} (Sample listing from Kahani — not a real event.)`)}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n')
}

export const osmLink = (ev) => `https://www.openstreetmap.org/?mlat=${ev.lat}&mlon=${ev.lng}#map=16/${ev.lat}/${ev.lng}`
