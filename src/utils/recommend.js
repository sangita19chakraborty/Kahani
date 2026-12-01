import { CATALOG, CATEGORY_BY_ID, findItem } from './catalog'
import { TV_CATEGORIES } from '../data/categories'

/**
 * Lightweight, transparent recommendation helpers over the sample catalogue.
 * Everything is a pure function so it can later be swapped for server-side logic.
 */

const inCategories = (categories) => (item) => !categories || categories.includes(item.category)

export const trending = (limit = 12, categories) =>
  CATALOG.filter(inCategories(categories)).sort((a, b) => b.buzz - a.buzz).slice(0, limit)

export const popular = (categories, limit = 12) =>
  CATALOG.filter(inCategories(categories)).sort((a, b) => b.popularity - a.popularity).slice(0, limit)

/** Well-loved but under-the-radar. */
export const hiddenGems = (limit = 12) =>
  CATALOG.filter((i) => i.rating >= 4.2 && i.popularity < 45)
    .sort((a, b) => b.rating - a.rating || a.popularity - b.popularity)
    .slice(0, limit)

export const trendingTV = (limit = 12) => trending(limit, TV_CATEGORIES)

/** Match score against the user's declared interests. */
export function forYou(user, { exclude = [], limit = 12 } = {}) {
  const { categories, countries, languages, genres } = user.interests
  const skip = new Set(exclude)
  return CATALOG.filter((i) => !skip.has(i.title))
    .map((i) => ({
      item: i,
      score:
        (countries.includes(i.country) ? 2 : 0) +
        (languages.includes(i.language) ? 1.5 : 0) +
        (genres.includes(i.genre) ? 2 : 0) +
        (categories.includes(i.category) ? 1 : 0) +
        i.rating * 0.4 +
        i.popularity * 0.01,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.item)
}

/**
 * "Explore Beyond Your Comfort Zone".
 * For each medium the user enjoys, suggest titles in related media whose country AND language
 * are both new to them. Picks are spread round-robin across countries so one place doesn't
 * dominate; `seed` rotates the order for the "Surprise me" button.
 */
const BLOCKS = [
  {
    id: 'dramas',
    interest: 'kdrama',
    pool: ['jdrama', 'thdrama', 'cdrama', 'series'],
    blurb: 'The same pull — big feelings, serial storytelling — from other corners of the world.',
  },
  {
    id: 'books',
    interest: 'book',
    pool: ['book'],
    blurb: 'Fiction and classics written in languages and places you haven’t read yet.',
  },
  {
    id: 'films',
    interest: 'movie',
    pool: ['movie', 'anime', 'documentary'],
    blurb: 'Cinema, animation and documentaries from further afield.',
  },
]

export function comfortZone(user, seed = 0, perBlock = 8) {
  const { categories, countries, languages, genres } = user.interests
  const known = { countries: new Set(countries), languages: new Set(languages) }
  const active = BLOCKS.filter((b) => categories.includes(b.interest))
  const blocks = active.length ? active : BLOCKS

  return blocks.map((block) => {
    const candidates = CATALOG.filter(
      (i) => block.pool.includes(i.category) && !known.countries.has(i.country) && !known.languages.has(i.language),
    )
      .map((i) => ({ i, q: i.rating * 20 + i.popularity * 0.3 + (genres.includes(i.genre) ? 8 : 0) }))
      .sort((a, b) => b.q - a.q)
      .map((x) => x.i)

    // Group by country, then pick round-robin so several places are represented.
    const groups = new Map()
    candidates.forEach((i) => groups.set(i.country, [...(groups.get(i.country) ?? []), i]))
    const order = [...groups.keys()]
    const rot = order.length ? seed % order.length : 0
    const rotated = [...order.slice(rot), ...order.slice(0, rot)]
    const items = []
    for (let round = 0; items.length < perBlock; round++) {
      let added = false
      for (const c of rotated) {
        const pick = groups.get(c)[round]
        if (pick && items.length < perBlock) {
          items.push(pick)
          added = true
        }
      }
      if (!added) break
    }

    const label = CATEGORY_BY_ID[block.interest].label
    return {
      id: block.id,
      title:
        block.id === 'dramas'
          ? `Because you love ${label}`
          : block.id === 'books'
            ? 'Because you read across languages'
            : 'Because you love Korean cinema',
      blurb: block.blurb,
      items,
      countries: [...new Set(items.map((i) => i.country))],
      languages: [...new Set(items.map((i) => i.language))],
    }
  })
}

/** Resolve activity rows ({title, …}) into catalogue items, dropping unknown titles. */
export const attach = (rows) =>
  rows.map((r) => ({ ...r, item: findItem(r.title) })).filter((r) => r.item)
