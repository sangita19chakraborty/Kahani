import { useMemo } from 'react'
import { BookOpen, Tv, Play, Folder, Globe, Languages, Target } from 'lucide-react'
import { ProgressBar } from '../ui/Inputs'
import { TONES, TONE_ORDER } from '../../utils/tones'
import { kindOf } from '../../utils/library'
import { cn } from '../../utils/cn'

/** Numbers derived from the user's library — recalculated whenever it changes. */
export function useLibraryStats(entries, collections) {
  return useMemo(() => {
    const completed = (k) => entries.filter((e) => e.status === 'completed' && kindOf(e.item) === k).length
    const countries = new Set(entries.map((e) => e.item.country))
    const languages = {}
    entries.forEach((e) => (languages[e.item.language] = (languages[e.item.language] ?? 0) + 1))
    return {
      booksRead: completed('reading'),
      watched: completed('watching'),
      inProgress: entries.filter((e) => e.status === 'current').length,
      collections: collections.length,
      countries: countries.size,
      languageCount: Object.keys(languages).length,
      languages: Object.entries(languages).sort((a, b) => b[1] - a[1]),
      total: entries.length,
    }
  }, [entries, collections])
}

const Tile = ({ icon: Icon, value, label, tone }) => (
  <div className={cn('rounded-3xl p-5', TONES[tone].bg)}>
    <Icon size={18} strokeWidth={1.6} className="text-cocoa-soft" aria-hidden />
    <p className="mt-4 font-display text-4xl leading-none text-cocoa">{value}</p>
    <p className="mt-1.5 text-sm text-cocoa-soft">{label}</p>
  </div>
)

export function StatTiles({ stats }) {
  return (
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      <Tile icon={BookOpen} value={stats.booksRead} label="Books completed" tone="sage" />
      <Tile icon={Tv} value={stats.watched} label="Titles watched" tone="lavender" />
      <Tile icon={Play} value={stats.inProgress} label="In progress" tone="peach" />
      <Tile icon={Folder} value={stats.collections} label="Collections" tone="blush" />
      <Tile icon={Globe} value={stats.countries} label="Countries explored" tone="butter" />
      <Tile icon={Languages} value={stats.languageCount} label="Languages" tone="lavender" />
    </dl>
  )
}

/** Yearly reading goal with a gentle progress bar. */
export function GoalCard({ goal, done }) {
  const pct = Math.min(100, Math.round((done / Math.max(goal.target, 1)) * 100))
  return (
    <div className="card-surface p-6">
      <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-cocoa-soft">
        <Target size={14} aria-hidden /> Reading goal
      </p>
      <p className="mt-3 font-display text-4xl text-cocoa">
        {done} <span className="text-2xl text-cocoa-soft">/ {goal.target}</span>
      </p>
      <p className="text-sm text-cocoa-soft">{goal.label}</p>
      <ProgressBar value={pct} label="Reading goal progress" className="mt-4 h-2.5" tone="bg-cocoa" />
      <p className="mt-2 text-xs text-cocoa-soft">
        {done >= goal.target ? 'Goal reached — wonderful!' : `${goal.target - done} to go`}
      </p>
    </div>
  )
}

/** Stacked bar showing which languages your library is made of. */
export function LanguageBreakdown({ stats }) {
  const top = stats.languages.slice(0, 6)
  const rest = stats.languages.slice(6).reduce((n, [, c]) => n + c, 0)
  const segments = rest ? [...top, ['Other', rest]] : top
  return (
    <div className="card-surface p-6">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-cocoa-soft">Your library, by language</p>
      {stats.total === 0 ? (
        <p className="mt-4 text-sm text-cocoa-soft">Add a few titles to see your language mix.</p>
      ) : (
        <>
          <div className="mt-4 flex h-4 overflow-hidden rounded-full bg-ivory-deep" role="img" aria-label="Library share by language">
            {segments.map(([name, count], i) => (
              <div key={name} title={`${name}: ${count}`} className={TONES[TONE_ORDER[i % 5]].dot} style={{ width: `${(count / stats.total) * 100}%` }} />
            ))}
          </div>
          <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-cocoa-soft">
            {segments.map(([name, count], i) => (
              <li key={name} className="inline-flex items-center gap-2">
                <span className={cn('h-3 w-3 rounded-full', TONES[TONE_ORDER[i % 5]].dot)} aria-hidden />
                {name} <span className="text-cocoa">{count}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}
