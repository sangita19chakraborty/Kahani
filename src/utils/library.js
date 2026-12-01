import { Bookmark, BookOpen, Play, CircleCheck, Pause, CircleX } from 'lucide-react'

/**
 * Library rules shared by the UI and the reducer.
 * Books use the "reading" library; everything else (films, series, dramas, anime, docs)
 * uses the "watching" library.
 */
export const STATUSES = ['want', 'current', 'completed', 'hold', 'dropped']

export const kindOf = (itemOrCategory) => {
  const category = typeof itemOrCategory === 'string' ? itemOrCategory : itemOrCategory.category
  return category === 'book' ? 'reading' : 'watching'
}

export const KIND_META = {
  reading: { label: 'Reading Library', short: 'Reading', verb: 'read', browse: '/discover?category=book' },
  watching: { label: 'Watching Library', short: 'Watching', verb: 'watch', browse: '/discover?category=movie' },
}

export const STATUS_META = {
  want: { icon: Bookmark, tone: 'lavender', labels: { reading: 'Want to Read', watching: 'Want to Watch' } },
  current: { icon: BookOpen, tone: 'sage', labels: { reading: 'Currently Reading', watching: 'Currently Watching' } },
  completed: { icon: CircleCheck, tone: 'butter', labels: { reading: 'Completed', watching: 'Completed' } },
  hold: { icon: Pause, tone: 'peach', labels: { reading: 'On Hold', watching: 'On Hold' } },
  dropped: { icon: CircleX, tone: 'blush', labels: { reading: 'Dropped', watching: 'Dropped' } },
}
// "Currently Watching" reads better with a play icon
STATUS_META.current.iconFor = { reading: BookOpen, watching: Play }

export const statusLabel = (status, kind) => STATUS_META[status].labels[kind]
export const statusIcon = (status, kind) => STATUS_META[status].iconFor?.[kind] ?? STATUS_META[status].icon

export const STATUS_ORDER = { current: 0, want: 1, hold: 2, completed: 3, dropped: 4 }

/* ---------------- progress ---------------- */

export const defaultProgress = () => ({ mode: 'percent', current: 0, total: 0, percent: 0, note: '' })

const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, Number.isFinite(n) ? n : lo))

/** 0–100. Pages mode is computed from current/total; otherwise the stored percent. */
export const percentOf = (progress) => {
  if (!progress) return 0
  if (progress.mode === 'pages' && progress.total > 0) {
    return clamp(Math.round((progress.current / progress.total) * 100), 0, 100)
  }
  return clamp(Math.round(progress.percent ?? 0), 0, 100)
}

export const completeProgress = (progress) =>
  progress.mode === 'pages' && progress.total > 0
    ? { ...progress, current: progress.total, percent: 100 }
    : { ...progress, percent: 100 }

export const resetProgress = (progress) => ({ ...progress, current: 0, percent: 0 })

/** Human text under a progress bar. */
export const progressDetail = (entry) => {
  const { progress } = entry
  const pct = percentOf(progress)
  if (progress.note) return progress.note
  if (progress.mode === 'pages' && progress.total > 0) return `Page ${progress.current} of ${progress.total}`
  return `${pct}% complete`
}

/**
 * Apply a patch ({status?, progress?, favourite?}) to an entry (or create one).
 * Sensible automatic transitions:
 *  - progress reaches 100%                → Completed
 *  - progress > 0 while Want/Completed    → Currently reading/watching
 *  - status set to Completed              → progress set to 100%
 *  - leaving Completed (was 100%)         → progress reset to 0
 */
export function applyEntryPatch(prev, itemId, patch, now = Date.now()) {
  const base = prev ?? { itemId, status: 'want', addedAt: now, favourite: false, progress: defaultProgress() }
  let progress = patch.progress ? { ...base.progress, ...patch.progress } : base.progress
  let status = patch.status ?? base.status

  if (patch.progress && patch.status === undefined) {
    const pct = percentOf(progress)
    if (pct >= 100) status = 'completed'
    else if (pct > 0 && (status === 'want' || status === 'completed')) status = 'current'
  }
  if (patch.status === 'completed') progress = completeProgress(progress)
  else if (patch.status && base.status === 'completed' && percentOf(progress) >= 100) progress = resetProgress(progress)

  return { ...base, status, progress, favourite: patch.favourite ?? base.favourite, updatedAt: now }
}
