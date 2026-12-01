import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { SearchX } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import SearchBar from '../components/navigation/SearchBar'
import FilterPanel, { CategoryTabs } from '../components/filters/FilterBar'
import MediaCard from '../components/cards/MediaCard'
import CountryCard from '../components/cards/CountryCard'
import LanguageCard from '../components/cards/LanguageCard'
import ComfortZone from '../components/sections/ComfortZone'
import SectionHeading from '../components/ui/SectionHeading'
import Shelf from '../components/ui/Shelf'
import Select from '../components/ui/Select'
import EmptyState from '../components/ui/EmptyState'
import Button from '../components/ui/Button'
import Chip from '../components/ui/Chip'
import { useUserData } from '../context/UserDataContext'
import { FEATURED_COUNTRIES, FEATURED_LANGUAGES } from '../data/places'
import { CATEGORY_BY_ID, ERAS, POPULARITY_LEVELS, SORTS, filterCatalog, getCountries, getGenres, getLanguages, otherCountries, otherLanguages } from '../utils/catalog'
import { slugify } from '../utils/slug'

const FILTER_KEYS = ['category', 'country', 'language', 'genre', 'era', 'popularity', 'rating']
const PAGE_SIZE = 24
// Varied cover ratios give the grid a Pinterest-style rhythm.
const RATIOS = ['aspect-[2/3]', 'aspect-[3/4]', 'aspect-[4/5]', 'aspect-[2/3]', 'aspect-[3/4]']

const labelFor = (key, value) => {
  if (key === 'category') return CATEGORY_BY_ID[value]?.label ?? value
  if (key === 'era') return ERAS.find((e) => e.id === value)?.label ?? value
  if (key === 'popularity') return POPULARITY_LEVELS.find((p) => p.id === value)?.label ?? value
  if (key === 'rating') return `${value}+`
  return value
}

/**
 * Filters live in the URL (?category=&country=&language=&genre=&era=&popularity=&rating=&q=&sort=)
 * so every view is shareable, and the navbar search, home-page tiles and filters drive the same state.
 * With no filters active, Discover also shows the country / language / comfort-zone explorers.
 */
export default function Discover() {
  const { interests } = useUserData()
  const [params, setParams] = useSearchParams()
  const get = (k, d = 'all') => params.get(k) ?? d
  const values = Object.fromEntries(FILTER_KEYS.map((k) => [k, get(k)]))
  const q = params.get('q') ?? ''
  const sort = get('sort', 'popular')

  const activeKeys = FILTER_KEYS.filter((k) => values[k] !== 'all')
  const isFiltering = activeKeys.length > 0 || q !== ''

  const results = useMemo(
    () => filterCatalog({ ...values, q, sort }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [params.toString()],
  )

  const [limit, setLimit] = useState(PAGE_SIZE)
  useEffect(() => setLimit(PAGE_SIZE), [params.toString()])

  const onChange = (key, value) => {
    const next = new URLSearchParams(params)
    if (!value || value === 'all') next.delete(key)
    else next.set(key, value)
    setParams(next, { replace: true })
  }
  const clearFilters = () => {
    const next = new URLSearchParams()
    if (q) next.set('q', q)
    setParams(next, { replace: true })
  }

  // If the search text names a country or language, offer a shortcut to its page.
  const shortcuts = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean)
    if (!words.length) return []
    return [
      ...getCountries().filter((c) => words.some((w) => c.toLowerCase().includes(w) && w.length > 2)).map((c) => ({ kind: 'country', name: c })),
      ...getLanguages().filter((l) => words.some((w) => l.toLowerCase() === w)).map((l) => ({ kind: 'language', name: l })),
    ]
  }, [q])

  const shown = results.slice(0, limit)
  const title = q ? `Results for “${q}”` : values.category !== 'all' ? CATEGORY_BY_ID[values.category].label : 'Something new to fall into'

  return (
    <>
      <PageHeader
        tone="lavender"
        eyebrow="Discover"
        title={title}
        subtitle="Search, or filter by category, country, language, genre, year, popularity and rating — in any combination."
      >
        <SearchBar size="lg" scope="catalog" className="max-w-3xl" />
        <div className="mt-6">
          <CategoryTabs value={values.category} onChange={onChange} />
        </div>
      </PageHeader>

      <div className="page-container pt-12">
        {!isFiltering && (
          <div className="space-y-16 pb-16">
            <Shelf eyebrow="By country" title="Explore a country" subtitle="Each has its own page of books, films and dramas.">
              {FEATURED_COUNTRIES.map((c) => (
                <CountryCard key={c.name} country={c} className="w-56 shrink-0 snap-start sm:w-60" />
              ))}
            </Shelf>
            <div className="-mt-10 flex flex-wrap items-center gap-2">
              <span className="text-sm text-cocoa-soft">More countries:</span>
              {otherCountries().map((c) => (
                <Link key={c} to={`/country/${slugify(c)}`} tabIndex={-1}><Chip>{c}</Chip></Link>
              ))}
            </div>

            <section id="languages" className="scroll-mt-28">
              <SectionHeading eyebrow="By language" title="Read and watch in the original" subtitle="Every title keeps its original language front and centre." />
              <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                {FEATURED_LANGUAGES.map((l) => (
                  <LanguageCard key={l.name} language={l} />
                ))}
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="text-sm text-cocoa-soft">Other languages:</span>
                {otherLanguages().map((l) => (
                  <Link key={l} to={`/language/${slugify(l)}`} tabIndex={-1}><Chip>{l}</Chip></Link>
                ))}
              </div>
            </section>

            <ComfortZone user={{ interests }} />
          </div>
        )}

        <section id="browse" className="scroll-mt-28">
          <SectionHeading eyebrow={isFiltering ? 'Results' : 'Everything'} title={isFiltering ? 'Matching titles' : 'Browse all titles'} />

          {shortcuts.length > 0 && (
            <p className="mt-4 flex flex-wrap items-center gap-2 text-sm text-cocoa-soft">
              Jump to:
              {shortcuts.map((s) => (
                <Link key={s.kind + s.name} to={`/${s.kind}/${slugify(s.name)}`} className="rounded-full bg-sage px-3.5 py-1.5 font-medium text-cocoa hover:bg-sage-deep/60">
                  {s.name} {s.kind === 'country' ? 'page' : 'titles'} →
                </Link>
              ))}
            </p>
          )}

          <div className="mt-6">
            <FilterPanel
              values={values}
              labelFor={labelFor}
              onChange={onChange}
              onClear={clearFilters}
              activeKeys={activeKeys}
              options={{ languages: getLanguages(), countries: getCountries(), genres: getGenres() }}
            />
          </div>

          <div className="mb-6 mt-8 flex items-center justify-between gap-4">
            <p className="text-sm text-cocoa-soft" aria-live="polite">
              {results.length} {results.length === 1 ? 'title' : 'titles'}
            </p>
            <Select id="sort" label="Sort by" value={sort} onChange={(v) => onChange('sort', v === 'popular' ? '' : v)} options={SORTS} className="w-48" />
          </div>

          {results.length ? (
            <>
              <div className="columns-2 gap-4 sm:columns-3 sm:gap-6 lg:columns-4 xl:columns-5">
                {shown.map((item, i) => (
                  <MediaCard key={item.id} item={item} ratio={RATIOS[i % RATIOS.length]} className="mb-7 break-inside-avoid" />
                ))}
              </div>
              {results.length > shown.length && (
                <div className="mt-4 text-center">
                  <Button variant="soft" onClick={() => setLimit((l) => l + PAGE_SIZE)}>
                    Show more ({results.length - shown.length} left)
                  </Button>
                </div>
              )}
            </>
          ) : (
            <EmptyState
              icon={SearchX}
              tone="peach"
              title="Nothing matches just yet"
              description="Try fewer filters, a different language or country, or a broader search."
              action={<Button variant="soft" onClick={() => setParams({}, { replace: true })}>Reset everything</Button>}
            />
          )}
        </section>
      </div>
    </>
  )
}
