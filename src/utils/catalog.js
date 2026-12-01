import { CATALOG_ITEMS } from '../data/catalog'
import { CATEGORIES } from '../data/categories'
import { FEATURED_COUNTRIES, FEATURED_LANGUAGES } from '../data/places'
import { slugify } from './slug'

export const CATALOG = CATALOG_ITEMS
export const CATALOG_BY_ID = Object.fromEntries(CATALOG_ITEMS.map((i) => [i.id, i]))

export const CATEGORY_BY_ID = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]))
export const categoryLabel = (id) => CATEGORY_BY_ID[id]?.singular ?? id

/** Release / publication eras for the year filter. */
export const ERAS = [
  { id: '2020s', label: '2020s', from: 2020, to: 2099 },
  { id: '2010s', label: '2010s', from: 2010, to: 2019 },
  { id: '2000s', label: '2000s', from: 2000, to: 2009 },
  { id: '1990s', label: '1990s', from: 1990, to: 1999 },
  { id: '1980s', label: '1980s', from: 1980, to: 1989 },
  { id: 'classic', label: 'Before 1980', from: 0, to: 1979 },
]

export const POPULARITY_LEVELS = [
  { id: 'mainstream', label: 'Mainstream favourites', test: (p) => p >= 70 },
  { id: 'rising', label: 'Rising & well-loved', test: (p) => p >= 45 && p < 70 },
  { id: 'hidden', label: 'Hidden gems', test: (p) => p < 45 },
]

export const RATING_OPTIONS = [
  { id: '3.5', label: '3.5 & up' },
  { id: '4', label: '4.0 & up' },
  { id: '4.5', label: '4.5 & up' },
]

export const SORTS = [
  { id: 'popular', label: 'Most popular' },
  { id: 'trending', label: 'Trending this week' },
  { id: 'rating', label: 'Highest rated' },
  { id: 'newest', label: 'Newest first' },
  { id: 'oldest', label: 'Oldest first' },
  { id: 'title', label: 'Title A–Z' },
]

const SORTERS = {
  popular: (a, b) => b.popularity - a.popularity || b.rating - a.rating,
  trending: (a, b) => b.buzz - a.buzz || b.popularity - a.popularity,
  rating: (a, b) => b.rating - a.rating || b.popularity - a.popularity,
  newest: (a, b) => b.year - a.year,
  oldest: (a, b) => a.year - b.year,
  title: (a, b) => a.title.localeCompare(b.title),
}

const unique = (key, items = CATALOG) => [...new Set(items.map((i) => i[key]))].sort((a, b) => a.localeCompare(b))

export const getCountries = (items) => unique('country', items)
export const getLanguages = (items) => unique('language', items)
export const getGenres = (items) => unique('genre', items)

/** Resolve "south-korea" back to the catalogue's "South Korea" (or undefined). */
export const countryFromSlug = (slug) => getCountries().find((c) => slugify(c) === slug)
export const languageFromSlug = (slug) => getLanguages().find((l) => slugify(l) === slug)

export const countryMeta = (name) =>
  FEATURED_COUNTRIES.find((c) => c.name === name) ?? { name, native: name, tone: 'lavender', tagline: '' }
export const languageMeta = (name) =>
  FEATURED_LANGUAGES.find((l) => l.name === name) ?? { name, native: name, tone: 'lavender' }

export const otherCountries = () => getCountries().filter((c) => !FEATURED_COUNTRIES.some((f) => f.name === c))
export const otherLanguages = () => getLanguages().filter((l) => !FEATURED_LANGUAGES.some((f) => f.name === l))

export const countBy = (key, value) => CATALOG.filter((i) => i[key] === value).length

export const findItem = (title, category) =>
  CATALOG.find((i) => i.title === title && (!category || i.category === category))

/** Lower-case and strip accents so “amelie” finds “Amélie” and “pedro paramo” finds “Pedro Páramo”. */
export const fold = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

/**
 * Combine any mix of filters. All given filters must match (AND).
 * `q` is split into words; every word must appear somewhere in the item's
 * title, creator, country, language, genre or category — so "korean romance" works.
 */
export function filterCatalog({
  category = 'all',
  country = 'all',
  language = 'all',
  genre = 'all',
  era = 'all',
  popularity = 'all',
  rating = 'all',
  q = '',
  sort = 'popular',
} = {}) {
  const words = fold(q.trim()).split(/\s+/).filter(Boolean)
  const eraDef = ERAS.find((e) => e.id === era)
  const popDef = POPULARITY_LEVELS.find((p) => p.id === popularity)
  const minRating = rating === 'all' ? 0 : Number(rating)

  return CATALOG.filter((item) => {
    if (category !== 'all' && item.category !== category) return false
    if (country !== 'all' && item.country !== country) return false
    if (language !== 'all' && item.language !== language) return false
    if (genre !== 'all' && item.genre !== genre) return false
    if (eraDef && (item.year < eraDef.from || item.year > eraDef.to)) return false
    if (popDef && !popDef.test(item.popularity)) return false
    if (item.rating < minRating) return false
    if (words.length) {
      const hay = [
        item.title,
        item.creator,
        item.country,
        item.language,
        item.genre,
        item.category,
        CATEGORY_BY_ID[item.category]?.singular,
      ]
        .join(' ')
      const folded = fold(hay)
      if (!words.every((w) => folded.includes(w))) return false
    }
    return true
  }).sort(SORTERS[sort] ?? SORTERS.popular)
}
