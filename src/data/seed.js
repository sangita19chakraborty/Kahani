import { findItem } from '../utils/catalog'
import { applyEntryPatch } from '../utils/library'
import { buildJournalSeed } from './journalSeed'
import { seedCommunity } from '../utils/communityState'
import { seedEvents } from '../utils/eventsState'
import { seedNotifications } from '../utils/notificationsState'
import { defaultSettings } from '../utils/settingsState'

/**
 * DEMO SEED — what a first-time visitor sees. Built from catalogue titles so ids stay valid.
 * Real accounts would start empty (or from onboarding picks); delete this file's usage in
 * userRepository.load() when that happens.
 */
const DAY = 86_400_000

// [title, status, extras]
const LIBRARY = [
  // Reading
  ['Pachinko', 'current', { progress: { mode: 'pages', current: 318, total: 512 } }],
  ['Convenience Store Woman', 'current', { progress: { mode: 'percent', percent: 35, note: 'Chapter 4 of 10' } }],
  ['The Shadow of the Wind', 'current', { progress: { mode: 'percent', percent: 12 } }],
  ['The Three-Body Problem', 'want'],
  ['My Brilliant Friend', 'want'],
  ['To Live', 'want'],
  ['Pedro Páramo', 'want'],
  ['Snow', 'want'],
  ['The Vegetarian', 'completed', { favourite: true }],
  ['Almond', 'completed', { favourite: true }],
  ['Norwegian Wood', 'completed'],
  ['Interpreter of Maladies', 'completed', { favourite: true }],
  ['Pather Panchali', 'completed', { favourite: true, category: 'book' }],
  ['Gitanjali', 'completed'],
  ['Kim Ji-young, Born 1982', 'completed'],
  ['Dream of the Red Chamber', 'hold', { progress: { mode: 'percent', percent: 18 } }],
  ['Wolf Hall', 'dropped', { progress: { mode: 'percent', percent: 9 } }],
  // Watching
  ['Our Beloved Summer', 'current', { progress: { mode: 'percent', percent: 75, note: 'Episode 12 of 16' } }],
  ['Dark', 'current', { progress: { mode: 'percent', percent: 40, note: 'Season 2 · Episode 4' } }],
  ['Spirited Away', 'current', { progress: { mode: 'percent', percent: 55, note: '52 min left' } }],
  ['Drive My Car', 'want'],
  ['Heeramandi', 'want'],
  ['Midnight Diner', 'want'],
  ['Frieren: Beyond Journey’s End', 'want'],
  ['Bad Buddy', 'want'],
  ['Parasite', 'completed', { favourite: true }],
  ['Crash Landing on You', 'completed', { favourite: true }],
  ['Reply 1988', 'completed', { favourite: true }],
  ['Goblin', 'completed'],
  ['Hospital Playlist', 'completed'],
  ['Your Name', 'completed'],
  ['The Lunchbox', 'completed', { favourite: true }],
  ['Money Heist', 'completed'],
  ['Sacred Games', 'hold', { progress: { mode: 'percent', percent: 30, note: 'Season 1 · Episode 3' } }],
  ['The Magnificent Century', 'dropped', { progress: { mode: 'percent', percent: 8 } }],
]

const COLLECTIONS = [
  { name: 'My Favourite K-Dramas', visibility: 'public', tone: 'blush', description: 'Tissues, snacks, and a very long weekend.',
    titles: ['Crash Landing on You', 'Reply 1988', 'Goblin', 'Hospital Playlist', 'My Mister', 'Our Beloved Summer'] },
  { name: 'Books That Changed My Life', visibility: 'public', tone: 'sage', description: 'The ones I press into friends’ hands.',
    titles: ['Pather Panchali:book', 'Gitanjali', 'The Vegetarian', 'Almond', 'Interpreter of Maladies'] },
  { name: 'Best Reads of 2026', visibility: 'public', tone: 'lavender', description: 'A year in pages, in four languages.',
    titles: ['Pachinko', 'Convenience Store Woman', 'Kim Ji-young, Born 1982', 'Norwegian Wood'] },
  { name: 'Comfort Movies', visibility: 'public', tone: 'butter', description: 'For rainy Sundays and bad weeks.',
    titles: ['The Lunchbox', 'Little Forest', 'Amélie', 'Piku', 'Notting Hill', '3 Idiots'] },
  { name: 'My Favourite International Series', visibility: 'public', tone: 'peach', description: 'Subtitles on, phone off.',
    titles: ['Dark', 'Money Heist', 'Delhi Crime', 'Fleabag', 'Lupin'] },
  { name: 'Japanese Movies to Watch', visibility: 'private', tone: 'lavender', description: 'My slow-cinema queue.',
    titles: ['Drive My Car', 'Shoplifters', 'Tokyo Story', 'Spirited Away'] },
]

const resolve = (spec) => {
  const [title, category] = spec.split(':')
  return findItem(title, category)
}

export function buildSeed() {
  const now = Date.now()
  const library = {}
  LIBRARY.forEach(([title, status, extras = {}], i) => {
    const item = findItem(title, extras.category) ?? findItem(title)
    if (!item) return
    // Spread timestamps so "recently updated" ordering looks natural.
    const t = now - i * 1.5 * DAY
    const entry = applyEntryPatch(undefined, item.id, { status, progress: extras.progress, favourite: !!extras.favourite }, t)
    library[item.id] = { ...entry, addedAt: t - 10 * DAY }
  })

  const collections = COLLECTIONS.map((c, i) => ({
    id: `col-seed-${i + 1}`,
    name: c.name,
    description: c.description,
    visibility: c.visibility,
    tone: c.tone,
    itemIds: c.titles.map(resolve).filter(Boolean).map((it) => it.id),
    createdAt: now - (20 - i) * DAY,
    updatedAt: now - i * DAY,
  }))

  return {
    version: 5,
    profile: {
      name: 'Mira Sen',
      username: 'mira.reads',
      bio: 'Reads in three languages, watches in four. Collects marginalia, tea and unreasonably long dramas.',
      location: 'Seoul',
      avatar: null, // data-URL when a photo is uploaded
      tone: 'blush',
      favCountries: ['South Korea', 'India', 'Japan'],
      favLanguages: ['Korean', 'Bengali', 'English'],
      favGenres: ['Romance', 'Literary fiction', 'Drama', 'Slice of life'],
      clubIds: ['c1', 'c2', 'c3', 'c5'],
      followers: 214,
      following: 138,
      goal: { target: 12, label: 'books in 2026' },
      joinedAt: '2025-03-14',
    },
    library,
    collections,
    journal: buildJournalSeed(now),
    community: seedCommunity(now),
    events: seedEvents(),
    settings: defaultSettings(),
    notifications: seedNotifications(now),
  }
}
