import { filterCatalog } from './catalog'
import { popular } from './recommend'

export const uid = (p) => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

/** "just now", "12m", "3h", "2d", else a short date. */
export function timeAgo(ts, now = Date.now()) {
  const s = Math.max(0, (now - ts) / 1000)
  if (s < 60) return 'just now'
  if (s < 3600) return `${Math.floor(s / 60)}m ago`
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`
  if (s < 7 * 86400) return `${Math.floor(s / 86400)}d ago`
  return new Date(ts).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}

/** "Sat 6 Dec" from YYYY-MM-DD. */
export const dayLabel = (iso) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })

/**
 * Wrap a post or comment so it can go through the Phase 4 translation service, which works on
 * { id, reviewLanguage, reviewTitle, body, quote, translations }.
 */
export const translatable = (x) => ({
  id: x.id,
  reviewLanguage: x.lang,
  reviewTitle: x.title ?? '',
  body: x.body,
  quote: '',
  translations: Object.fromEntries(
    Object.entries(x.translations ?? {}).map(([lang, t]) => [lang, { reviewTitle: t.title ?? '', body: t.body ?? '', quote: '' }]),
  ),
})

/** Catalogue titles that suit a club (its "club recommendations"), derived from `club.focus`. */
export function clubPicks(club, limit = 6) {
  const f = club.focus ?? {}
  let list = filterCatalog({ language: f.language, country: f.country, category: f.category ?? 'all', q: f.q ?? '', sort: 'popular' })
  if (list.length < 3) list = popular(f.category ? [f.category] : undefined, limit)
  return list.slice(0, limit)
}

/** Which clubs to suggest: matches the user's favourite languages, countries and genres. */
export function recommendClubs(clubs, profile, limit = 6) {
  const langs = new Set(profile.favLanguages ?? [])
  const countries = (profile.favCountries ?? []).map((c) => c.toLowerCase())
  const genres = (profile.favGenres ?? []).map((g) => g.toLowerCase())
  return clubs
    .filter((c) => !c.joined && !c.private)
    .map((c) => {
      const place = `${c.country} ${c.focus?.country ?? ''}`.toLowerCase()
      const topic = `${c.focus?.q ?? ''} ${c.focus?.genre ?? ''} ${c.name} ${c.description}`.toLowerCase()
      const reasons = []
      let score = Math.log10(c.memberCount + 10) * 0.3
      if (langs.has(c.language)) (score += 3), reasons.push(`You like ${c.language}`)
      const hit = countries.find((k) => place.includes(k))
      if (hit) (score += 2), reasons.push('Matches a favourite country')
      const g = genres.find((k) => topic.includes(k))
      if (g) (score += 1.5), reasons.push(`Into ${g}`)
      return { club: c, score, reason: reasons[0] ?? 'Popular with readers like you' }
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
}

export const COUNTRY_OPTIONS = ['Worldwide', 'South Korea', 'Japan', 'China', 'Taiwan', 'India', 'Bangladesh', 'Thailand', 'Türkiye', 'Spain', 'Mexico', 'France', 'United Kingdom', 'United States', 'Other']
