import { BookOpen, Film, Tv, Heart, Wand2, PencilLine, Lock, Globe } from 'lucide-react'
import { hashOf, TONE_ORDER } from './tones'

/**
 * JOURNAL MODEL
 *
 * entry = {
 *   id, status: 'draft' | 'private' | 'public',
 *   type: 'book' | 'movie' | 'series' | 'drama' | 'anime',
 *   content: { itemId|null, category, title, creator, country, language, genre, tone, motif, cover|null },
 *   rating (0–5, halves), completedOn 'YYYY-MM-DD',
 *   reviewTitle, body, reviewLanguage, quote, tags[], images[] (data-URLs),
 *   template, theme,
 *   translations: { [languageName]: { reviewTitle, body, quote } }   // sample data only (see services/translation)
 *   createdAt, updatedAt
 * }
 * `content` is a snapshot, so an entry keeps working for titles that aren't in the catalogue.
 */

export const JOURNAL_TYPES = [
  { id: 'book', label: 'Book', icon: BookOpen, categories: ['book'], fallbackCategory: 'book' },
  { id: 'movie', label: 'Movie', icon: Film, categories: ['movie', 'documentary'], fallbackCategory: 'movie' },
  { id: 'series', label: 'TV Series', icon: Tv, categories: ['series'], fallbackCategory: 'series' },
  { id: 'drama', label: 'Drama', icon: Heart, categories: ['kdrama', 'cdrama', 'jdrama', 'thdrama'], fallbackCategory: 'kdrama' },
  { id: 'anime', label: 'Anime', icon: Wand2, categories: ['anime'], fallbackCategory: 'anime' },
]
export const TYPE_BY_ID = Object.fromEntries(JOURNAL_TYPES.map((t) => [t.id, t]))
export const typeOfCategory = (category) => JOURNAL_TYPES.find((t) => t.categories.includes(category))?.id ?? 'movie'

/** Profile tabs group the five types into three: books, movies, and episodic screen (drama, series, anime). */
export const reviewGroup = (type) => (type === 'book' ? 'book' : type === 'movie' ? 'movie' : 'screen')

export const TEMPLATES = [
  { id: 'diary', label: 'Diary page', hint: 'Ruled paper with washi tape' },
  { id: 'polaroid', label: 'Polaroid', hint: 'Photo frame, handwritten caption' },
  { id: 'ticket', label: 'Ticket stub', hint: 'Perforated admit-one stub' },
  { id: 'postcard', label: 'Postcard', hint: 'A note from the story' },
]

/** Soft pastel themes (class names written out so Tailwind keeps them). `line` = ruled-paper colour. */
export const THEMES = {
  blush: { label: 'Blush', surface: 'bg-blush/35', solid: 'bg-blush', deepBg: 'bg-blush-deep', edge: 'border-blush-deep/60', tape: 'bg-blush-deep/60', ink: 'text-blush-deep', line: '#EBCFD6' },
  lavender: { label: 'Lavender', surface: 'bg-lavender/45', solid: 'bg-lavender', deepBg: 'bg-lavender-deep', edge: 'border-lavender-deep/60', tape: 'bg-lavender-deep/60', ink: 'text-lavender-deep', line: '#DDD5EE' },
  sage: { label: 'Sage', surface: 'bg-sage/40', solid: 'bg-sage', deepBg: 'bg-sage-deep', edge: 'border-sage-deep/60', tape: 'bg-sage-deep/60', ink: 'text-sage-deep', line: '#CBDCC5' },
  peach: { label: 'Peach', surface: 'bg-peach/45', solid: 'bg-peach', deepBg: 'bg-peach-deep', edge: 'border-peach-deep/60', tape: 'bg-peach-deep/60', ink: 'text-peach-deep', line: '#F0D2BC' },
  butter: { label: 'Butter', surface: 'bg-butter/50', solid: 'bg-butter', deepBg: 'bg-butter-deep', edge: 'border-butter-deep/60', tape: 'bg-butter-deep/60', ink: 'text-butter-deep', line: '#F1E4B2' },
}

export const STATUS_META = {
  draft: { label: 'Draft', icon: PencilLine, tone: 'butter', hint: 'Unfinished — only you can see it.' },
  private: { label: 'Private', icon: Lock, tone: 'lavender', hint: 'Finished, kept in your journal only.' },
  public: { label: 'Published', icon: Globe, tone: 'sage', hint: 'Shown on your public profile.' },
}

export const SUGGESTED_TAGS = ['comfort', 'slow-burn', 'cried', 'rewatch', 'reread', 'mind-bending', 'rainy day', 'translated', 'cosy', 'unforgettable']
export const MAX_TAGS = 8
export const MAX_IMAGES = 3

/** Local calendar date as YYYY-MM-DD (not UTC, so "today" is right at any hour). */
export const todayISO = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
const parseDay = (iso) => new Date(`${iso}T00:00:00`)
export const formatDate = (iso) =>
  iso ? parseDay(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : ''
export const monthLabel = (iso) => (iso ? parseDay(iso).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) : 'Undated')
export const monthKey = (iso) => (iso ? iso.slice(0, 7) : '0000-00')

export const newId = () => `j-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

export const contentFromItem = (item) => ({
  itemId: item.id,
  category: item.category,
  title: item.title,
  creator: item.creator ?? '',
  country: item.country,
  language: item.language,
  genre: item.genre,
  tone: item.tone,
  motif: item.motif,
  cover: item.image ?? null,
})

export const customContent = (type, title, tone) => ({
  itemId: null,
  category: TYPE_BY_ID[type].fallbackCategory,
  title,
  creator: '',
  country: '',
  language: '',
  genre: '',
  tone: tone ?? TONE_ORDER[hashOf(title) % TONE_ORDER.length],
  motif: hashOf(title) % 8,
  cover: null,
})

export const emptyEntry = (type = 'book') => ({
  id: newId(),
  status: 'private',
  type,
  content: null,
  rating: 0,
  completedOn: todayISO(),
  reviewTitle: '',
  body: '',
  reviewLanguage: 'English',
  quote: '',
  tags: [],
  images: [],
  template: 'diary',
  theme: 'butter',
  translations: {},
  createdAt: Date.now(),
  updatedAt: Date.now(),
})

/** @returns {Record<string,string>} field → message. Drafts only need a title. */
export function validateEntry(entry, { draft = false } = {}) {
  const errors = {}
  if (!entry.content?.title?.trim()) errors.content = 'Choose what you’re reviewing, or add it by hand.'
  if (draft) return errors
  if (!entry.rating) errors.rating = 'Give it a star rating.'
  if (!entry.completedOn) errors.completedOn = 'When did you finish?'
  else if (entry.completedOn > todayISO()) errors.completedOn = 'That date is in the future.'
  if (!entry.reviewTitle.trim()) errors.reviewTitle = 'Add a heading for your review.'
  if (entry.body.trim().length < 20) errors.body = 'Write a few sentences (at least 20 characters).'
  return errors
}

export const bodyParagraphs = (text = '') => text.split(/\n{2,}|\n/).map((p) => p.trim()).filter(Boolean)
export const previewOf = (text = '') => text.replace(/\s+/g, ' ').trim()

/** Aggregate numbers for the journal header. */
export function journalStats(entries) {
  const finished = entries.filter((e) => e.status !== 'draft')
  const rated = finished.filter((e) => e.rating > 0)
  const langs = new Set(finished.map((e) => e.reviewLanguage))
  const year = String(new Date().getFullYear())
  return {
    total: entries.length,
    published: entries.filter((e) => e.status === 'public').length,
    drafts: entries.filter((e) => e.status === 'draft').length,
    average: rated.length ? rated.reduce((s, e) => s + e.rating, 0) / rated.length : 0,
    languages: langs.size,
    thisYear: finished.filter((e) => e.completedOn?.startsWith(year)).length,
  }
}

export const SORTS = [
  { id: 'recent', label: 'Newest first' },
  { id: 'oldest', label: 'Oldest first' },
  { id: 'rating', label: 'Highest rated' },
  { id: 'title', label: 'Title A–Z' },
]
export const SORTERS = {
  recent: (a, b) => (b.completedOn ?? '').localeCompare(a.completedOn ?? '') || b.updatedAt - a.updatedAt,
  oldest: (a, b) => (a.completedOn ?? '').localeCompare(b.completedOn ?? ''),
  rating: (a, b) => b.rating - a.rating || (b.completedOn ?? '').localeCompare(a.completedOn ?? ''),
  title: (a, b) => a.content.title.localeCompare(b.content.title),
}
