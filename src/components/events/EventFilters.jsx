import { useMemo } from 'react'
import { Search, SlidersHorizontal } from 'lucide-react'
import Chip from '../ui/Chip'
import Select from '../ui/Select'
import Button from '../ui/Button'
import { EVENT_CATEGORIES } from '../../data/eventCategories'
import { CITIES } from '../../data/cities'
import { DATE_PRESETS, DISTANCE_OPTIONS, PRICE_OPTIONS } from '../../utils/events'
import { cn } from '../../utils/cn'

const isDay = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v)

/** Category chips + distance / date / country / city / price selects + search. All controlled via `f` + `set`. */
export default function EventFilters({ f, set, clear, active, hasPlace }) {
  const countries = useMemo(() => [...new Set(CITIES.map((c) => c.country))].sort(), [])
  const cities = useMemo(() => CITIES.filter((c) => f.country === 'all' || c.country === f.country), [f.country])
  const toggleCat = (id) => set('cats', f.cats.includes(id) ? f.cats.filter((x) => x !== id) : [...f.cats, id])
  const dateSel = isDay(f.date) ? 'pick' : f.date

  return (
    <div className="space-y-4" role="search" aria-label="Filter events">
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0" role="group" aria-label="Event categories">
        <Chip active={!f.cats.length} onClick={() => set('cats', [])}>All kinds</Chip>
        {EVENT_CATEGORIES.map((c) => <Chip key={c.id} icon={c.icon} active={f.cats.includes(c.id)} onClick={() => toggleCat(c.id)}>{c.label}</Chip>)}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[12rem] flex-1 sm:max-w-xs">
          <Search size={15} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-cocoa-soft" aria-hidden />
          <input type="search" value={f.q} onChange={(e) => set('q', e.target.value)} aria-label="Search events" placeholder="Search events, venues, languages…"
            className="h-10 w-full rounded-full border border-cocoa-line bg-paper pl-10 pr-4 text-sm text-cocoa placeholder:text-cocoa-soft/70 focus:border-blush-deep focus:outline-none focus:ring-2 focus:ring-blush [&::-webkit-search-cancel-button]:hidden" />
        </div>
        <Select id="f-dist" label="Distance" value={f.dist} onChange={(v) => set('dist', v)} options={DISTANCE_OPTIONS} allLabel="Any distance" className={cn('w-40', !hasPlace && 'opacity-60')} disabled={!hasPlace} />
        <Select id="f-date" label="Date" value={dateSel} onChange={(v) => set('date', v === 'pick' ? new Date().toISOString().slice(0, 10) : v)} options={[...DATE_PRESETS.filter((d) => d.id !== 'any'), { id: 'pick', label: 'Pick a date…' }]} allLabel="Any date" className="w-40" />
        {dateSel === 'pick' && <input type="date" aria-label="Choose a date" value={f.date} onChange={(e) => e.target.value && set('date', e.target.value)} className="h-10 rounded-full border border-cocoa-line bg-paper px-4 text-sm text-cocoa focus:outline-none focus:ring-2 focus:ring-blush" />}
        <Select id="f-country" label="Country" value={f.country} onChange={(v) => { set('country', v); if (f.city !== 'all') set('city', 'all') }} options={countries} allLabel="Any country" className="w-44" />
        <Select id="f-city" label="City" value={f.city} onChange={(v) => set('city', v)} options={cities.map((c) => ({ id: c.id, label: c.name }))} allLabel="Any city" className="w-40" />
        <Select id="f-price" label="Price" value={f.price} onChange={(v) => set('price', v)} options={PRICE_OPTIONS} allLabel="Free or paid" className="w-36" />
        {active && <Button variant="ghost" size="sm" icon={SlidersHorizontal} onClick={clear}>Clear filters</Button>}
      </div>
      {!hasPlace && <p className="text-xs text-cocoa-soft">Pick a location above to filter by distance.</p>}
    </div>
  )
}
