import { useState } from 'react'
import { LayoutGrid, SlidersHorizontal, X } from 'lucide-react'
import Chip from '../ui/Chip'
import Select from '../ui/Select'
import { CATEGORIES } from '../../data/categories'
import { ERAS, POPULARITY_LEVELS, RATING_OPTIONS, CATALOG } from '../../utils/catalog'

/** Scrollable category chips with counts. Controlled via `value` / `onChange`. */
export function CategoryTabs({ value, onChange }) {
  return (
    <div
      role="group"
      aria-label="Category"
      className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
    >
      <Chip icon={LayoutGrid} active={value === 'all'} onClick={() => onChange('category', 'all')}>
        All
      </Chip>
      {CATEGORIES.map(({ id, label, icon }) => (
        <Chip key={id} icon={icon} active={value === id} onClick={() => onChange('category', id)}>
          {label}
          <span className={value === id ? 'text-ivory/70' : 'text-cocoa-muted'}>
            {CATALOG.filter((i) => i.category === id).length}
          </span>
        </Chip>
      ))}
    </div>
  )
}

const LABELS = {
  category: 'Category',
  country: 'Country',
  language: 'Language',
  genre: 'Genre',
  era: 'Year',
  popularity: 'Popularity',
  rating: 'Rating',
  q: 'Search',
}

/**
 * Country / language / genre / year / popularity / rating selects + removable summary chips.
 * Pure UI: the parent owns state (Discover keeps it in the URL). Filters combine with AND.
 * Collapsible on small screens.
 */
export default function FilterPanel({ values, options, labelFor = (k, v) => v, onChange, onClear, activeKeys }) {
  const [open, setOpen] = useState(false)
  const count = activeKeys.length

  return (
    <div>
      <div className="flex items-center gap-3 md:hidden">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="inline-flex h-10 items-center gap-2 rounded-full border border-cocoa-line bg-paper px-4 text-sm font-medium text-cocoa"
        >
          <SlidersHorizontal size={15} aria-hidden /> Filters
          {count > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-cocoa px-1 text-[11px] text-ivory">{count}</span>}
        </button>
      </div>

      <div className={`${open ? 'grid' : 'hidden'} mt-3 grid-cols-2 gap-2 md:mt-0 md:flex md:flex-wrap`}>
        <Select id="f-language" label="Language" value={values.language} onChange={(v) => onChange('language', v)} options={options.languages} allLabel="Any language" />
        <Select id="f-country" label="Country" value={values.country} onChange={(v) => onChange('country', v)} options={options.countries} allLabel="Any country" />
        <Select id="f-genre" label="Genre" value={values.genre} onChange={(v) => onChange('genre', v)} options={options.genres} allLabel="Any genre" />
        <Select id="f-era" label="Release or publication year" value={values.era} onChange={(v) => onChange('era', v)} options={ERAS} allLabel="Any year" />
        <Select id="f-pop" label="Popularity" value={values.popularity} onChange={(v) => onChange('popularity', v)} options={POPULARITY_LEVELS} allLabel="Any popularity" />
        <Select id="f-rating" label="Minimum rating" value={values.rating} onChange={(v) => onChange('rating', v)} options={RATING_OPTIONS} allLabel="Any rating" />
      </div>

      {count > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2" aria-label="Active filters">
          {activeKeys.map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => onChange(k, 'all')}
              className="inline-flex h-8 items-center gap-1.5 rounded-full bg-blush px-3 text-xs font-medium text-cocoa transition-colors hover:bg-blush-deep/70"
              aria-label={`Remove ${LABELS[k]} filter: ${labelFor(k, values[k])}`}
            >
              <span className="text-cocoa-soft">{LABELS[k]}:</span> {labelFor(k, values[k])}
              <X size={12} aria-hidden />
            </button>
          ))}
          <button
            type="button"
            onClick={onClear}
            className="h-8 rounded-full px-3 text-xs font-medium text-cocoa-soft hover:bg-ivory-deep hover:text-cocoa"
          >
            Clear all
          </button>
        </div>
      )}
    </div>
  )
}
