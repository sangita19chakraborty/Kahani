import { filterCatalog, fold } from './catalog'
import { MEMBERS } from '../data/members'
import { MEMBER_EXTRAS } from '../data/memberProfiles'

export const SEARCH_GROUPS = [
  { id: 'books', label: 'Books' },
  { id: 'movies', label: 'Movies' },
  { id: 'series', label: 'Series & dramas' },
  { id: 'users', label: 'People' },
  { id: 'clubs', label: 'Clubs' },
  { id: 'events', label: 'Events' },
]

const MOVIE_CATS = new Set(['movie', 'documentary'])
const words = (q) => fold(q.trim()).split(/\s+/).filter(Boolean)
const matchAll = (hay, ws) => { const h = fold(hay); return ws.every((w) => h.includes(w)) }
/** Lower = better: title starts with the query, then word-start, then anywhere. */
const rank = (title, q) => { const t = fold(title), s = fold(q.trim()); return t.startsWith(s) ? 0 : t.includes(` ${s}`) ? 1 : 2 }

export const itemPath = (item) => `/title/${item.id}`
export const personPath = (p) => (p.you ? '/profile' : `/u/${p.username}`)

/** The directory of people: sample members plus the signed-in user. */
export function peopleDirectory(profile) {
  const me = { id: 'me', you: true, name: profile.name, username: profile.username, tone: profile.tone, place: profile.location, avatar: profile.avatar, languages: profile.favLanguages ?? [], bio: profile.bio, likes: profile.favGenres ?? [] }
  return [me, ...MEMBERS.map((m) => ({ ...m, ...(MEMBER_EXTRAS[m.id] ?? {}) }))]
}

/**
 * Search everything at once. Each group is sorted by relevance. `limit` caps each group (suggestions).
 * sources: { profile, clubs, events }
 */
export function searchAll(q, { profile, clubs, events }, limit = Infinity) {
  const ws = words(q)
  const empty = Object.fromEntries(SEARCH_GROUPS.map((g) => [g.id, []]))
  if (!ws.length) return empty
  const cap = (list) => list.slice(0, limit)

  const catalog = filterCatalog({ q, sort: 'popular' })
  const sortR = (list, key) => [...list].sort((a, b) => rank(key(a), q) - rank(key(b), q))
  const out = {
    books: sortR(catalog.filter((i) => i.category === 'book'), (i) => i.title),
    movies: sortR(catalog.filter((i) => MOVIE_CATS.has(i.category)), (i) => i.title),
    series: sortR(catalog.filter((i) => i.category !== 'book' && !MOVIE_CATS.has(i.category)), (i) => i.title),
    users: sortR(peopleDirectory(profile).filter((p) => matchAll(`${p.name} ${p.username} ${p.place} ${(p.languages ?? []).join(' ')} ${p.bio ?? ''} ${(p.likes ?? []).join(' ')}`, ws)), (p) => p.name),
    clubs: sortR(clubs.filter((c) => matchAll(`${c.name} ${c.description} ${c.language} ${c.country}`, ws)), (c) => c.name),
    events: sortR(events.filter((e) => matchAll(`${e.title} ${e.venue} ${e.city} ${e.country} ${e.language} ${e.description}`, ws)), (e) => e.title),
  }
  return Object.fromEntries(Object.entries(out).map(([k, v]) => [k, cap(v)]))
}
