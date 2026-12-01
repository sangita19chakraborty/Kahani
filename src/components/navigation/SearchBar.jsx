import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { BookOpen, CalendarDays, Film, Search, Tv, UserRound, Users, X } from 'lucide-react'
import { useGlobalSearch } from '../../context/useGlobalSearch'
import { SEARCH_GROUPS, itemPath, personPath } from '../../utils/search'
import { cn } from '../../utils/cn'

const GROUP_ICON = { books: BookOpen, movies: Film, series: Tv, users: UserRound, clubs: Users, events: CalendarDays }
const pathFor = (group, x) => (group === 'users' ? personPath(x) : group === 'clubs' ? `/community/${x.id}` : group === 'events' ? `/events/${x.id}` : itemPath(x))
const labelFor = (group, x) => (group === 'users' ? x.name : group === 'clubs' ? x.name : x.title)
const subFor = (group, x) =>
  group === 'users' ? `@${x.username} · ${x.place}` : group === 'clubs' ? `${x.language} · ${x.memberCount.toLocaleString()} members` : group === 'events' ? `${x.city} · ${x.venue}` : `${x.creator ?? ''} · ${x.language} · ${x.year}`

/**
 * Search box.
 *  • default (global): type-ahead suggestions across books, movies, series & dramas, people, clubs and events;
 *    Enter (or "See all results") opens /search?q=…
 *  • `scope="catalog"`: the Phase 2 behaviour — Enter filters the Discover catalogue (/discover?q=…).
 * `size="lg"` is the big version used on Home and Discover.
 */
export default function SearchBar({ className, size = 'md', scope = 'global', placeholder }) {
  const id = useId()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [value, setValue] = useState(params.get('q') ?? '')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const box = useRef(null)
  const global = scope === 'global'
  const lg = size === 'lg'

  useEffect(() => { setValue(params.get('q') ?? '') }, [params])
  useEffect(() => {
    const onDown = (e) => { if (!box.current?.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [])

  const q = value.trim()
  const found = useGlobalSearch(global && open ? q : '', 3)
  const options = useMemo(() => SEARCH_GROUPS.flatMap((g) => found[g.id].map((x) => ({ group: g.id, label: g.label, x, key: `${g.id}-${x.id}` }))), [found])
  const showList = global && open && q.length >= 2

  const goAll = () => { setOpen(false); navigate(q ? (global ? `/search?q=${encodeURIComponent(q)}` : `/discover?q=${encodeURIComponent(q)}`) : global ? '/search' : '/discover') }
  const submit = (e) => {
    e.preventDefault()
    if (showList && active >= 0 && options[active]) { const o = options[active]; setOpen(false); navigate(pathFor(o.group, o.x)); return }
    goAll()
  }
  const onKey = (e) => {
    if (e.key === 'Escape') { setOpen(false); setActive(-1) }
    else if (e.key === 'ArrowDown' && showList) { e.preventDefault(); setActive((a) => (a + 1) % Math.max(1, options.length)) }
    else if (e.key === 'ArrowUp' && showList) { e.preventDefault(); setActive((a) => (a <= 0 ? options.length - 1 : a - 1)) }
  }

  let lastGroup = null
  return (
    <form role="search" onSubmit={submit} className={cn('relative', className)} ref={box}>
      <label htmlFor={id} className="sr-only">Search Kahani</label>
      <Search size={lg ? 20 : 17} strokeWidth={1.8} className={cn('pointer-events-none absolute top-1/2 -translate-y-1/2 text-cocoa-soft', lg ? 'left-5' : 'left-4')} aria-hidden />
      <input
        id={id} type="search" value={value} autoComplete="off"
        onChange={(e) => { setValue(e.target.value); setOpen(true); setActive(-1) }}
        onFocus={() => setOpen(true)} onKeyDown={onKey}
        role={global ? 'combobox' : undefined} aria-expanded={global ? showList : undefined} aria-controls={global ? `${id}-list` : undefined} aria-autocomplete={global ? 'list' : undefined}
        aria-activedescendant={showList && active >= 0 ? `${id}-opt-${active}` : undefined}
        placeholder={placeholder ?? (global ? 'Search books, films, people, clubs, events…' : 'Search titles, countries, languages, genres…')}
        className={cn('w-full rounded-full border border-cocoa-line bg-paper text-cocoa shadow-soft transition-colors placeholder:text-cocoa-soft/80 focus:border-blush-deep focus:outline-none focus:ring-2 focus:ring-blush [&::-webkit-search-cancel-button]:hidden', lg ? 'h-14 pl-14 pr-28 text-base' : 'h-11 pl-11 pr-10 text-sm')}
      />
      {value && (
        <button type="button" onClick={() => { setValue(''); setOpen(false) }} aria-label="Clear search" className={cn('absolute top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full text-cocoa-soft hover:bg-ivory-deep', lg ? 'right-24' : 'right-3')}><X size={14} aria-hidden /></button>
      )}
      {lg && <button type="submit" className="absolute right-2 top-1/2 h-10 -translate-y-1/2 rounded-full bg-cocoa px-5 text-sm font-medium text-ivory transition-colors hover:bg-cocoa-soft">Search</button>}

      {showList && (
        <div className="absolute inset-x-0 top-[calc(100%+8px)] z-50 max-h-[70vh] overflow-y-auto rounded-3xl border border-cocoa-line bg-ivory p-2 shadow-lift">
          <ul id={`${id}-list`} role="listbox" aria-label="Search suggestions">
            {options.map((o, i) => {
              const Icon = GROUP_ICON[o.group]
              const heading = o.group !== lastGroup
              lastGroup = o.group
              return (
                <li key={o.key} role="presentation">
                  {heading && <p className="px-3 pb-1 pt-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-cocoa-soft" role="presentation">{o.label}</p>}
                  <button id={`${id}-opt-${i}`} type="button" role="option" aria-selected={i === active} onMouseEnter={() => setActive(i)} onClick={() => { setOpen(false); navigate(pathFor(o.group, o.x)) }}
                    className={cn('flex w-full items-center gap-3 rounded-2xl px-3 py-2 text-left', i === active ? 'bg-blush/50' : 'hover:bg-ivory-deep')}>
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-lavender text-cocoa"><Icon size={16} aria-hidden /></span>
                    <span className="min-w-0"><span className="block truncate text-sm font-medium text-cocoa">{labelFor(o.group, o.x)}</span><span className="block truncate text-xs text-cocoa-soft">{subFor(o.group, o.x)}</span></span>
                  </button>
                </li>
              )
            })}
          </ul>
          {options.length === 0 && <p className="px-4 py-6 text-center text-sm text-cocoa-soft">No matches for “{q}”.</p>}
          <button type="button" onClick={goAll} className="mt-1 flex w-full items-center justify-center gap-2 rounded-2xl border-t border-cocoa-line px-3 py-3 text-sm font-medium text-cocoa hover:bg-ivory-deep"><Search size={15} aria-hidden /> See all results for “{q}”</button>
        </div>
      )}
    </form>
  )
}
