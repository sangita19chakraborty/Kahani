import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Feather, Languages, PenLine, Quote, Search, Star } from 'lucide-react'
import JournalCard from '../components/journal/JournalCard'
import Scrapbook from '../components/journal/Scrapbook'
import SectionHeading from '../components/ui/SectionHeading'
import Tabs from '../components/ui/Tabs'
import Select from '../components/ui/Select'
import Chip from '../components/ui/Chip'
import Button from '../components/ui/Button'
import EmptyState from '../components/ui/EmptyState'
import { inputClass } from '../components/ui/Inputs'
import { useUserData } from '../context/UserDataContext'
import { useDialogs } from '../context/DialogsContext'
import { CATALOG_BY_ID } from '../utils/catalog'
import { JOURNAL_TYPES, SORTERS, SORTS, THEMES, journalStats, monthKey, monthLabel } from '../utils/journal'
import { langCode } from '../utils/language'
import { buildCommunityReviews } from '../data/communityReviews'
import { cn } from '../utils/cn'

const STATUS_TABS = [
  { id: 'all', label: 'All' },
  { id: 'public', label: 'Published' },
  { id: 'private', label: 'Private' },
  { id: 'draft', label: 'Drafts' },
]

/**
 * My Journal — a personal review diary. Entries are grouped by month like pages in a book,
 * with a "margins" strip of favourite scenes on top and a multilingual shelf of other readers'
 * public reviews (each with a Translate button) at the bottom.
 */
export default function Journal() {
  const { journal } = useUserData()
  const { openEditor, openReview } = useDialogs()
  const [params, setParams] = useSearchParams()

  // Deep links: /journal?new=1 (burger menu) and /journal?new=1&item=<catalogue id> (from the library).
  useEffect(() => {
    if (params.get('new') !== '1') return
    const item = CATALOG_BY_ID[params.get('item')]
    openEditor({ item })
    const next = new URLSearchParams(params)
    next.delete('new')
    next.delete('item')
    setParams(next, { replace: true })
  }, [params, openEditor, setParams])

  // Deep link from a notification: /journal?open=<entry id> opens that entry.
  useEffect(() => {
    const id = params.get('open')
    if (!id) return
    if (journal.some((e) => e.id === id)) openReview(id)
    const next = new URLSearchParams(params)
    next.delete('open')
    setParams(next, { replace: true })
  }, [params, journal, openReview, setParams])

  const status = STATUS_TABS.some((t) => t.id === params.get('status')) ? params.get('status') : 'all'
  const type = JOURNAL_TYPES.some((t) => t.id === params.get('type')) ? params.get('type') : 'all'
  const [sort, setSort] = useState('recent')
  const [q, setQ] = useState('')
  const [tag, setTag] = useState(null)
  const setParam = (k, v, dflt) => {
    const next = new URLSearchParams(params)
    v === dflt ? next.delete(k) : next.set(k, v)
    setParams(next, { replace: true })
  }

  const stats = useMemo(() => journalStats(journal), [journal])
  const count = (s) => (s === 'all' ? journal.length : journal.filter((e) => e.status === s).length)

  const tagCounts = useMemo(() => {
    const m = {}
    journal.forEach((e) => e.tags.forEach((t) => (m[t] = (m[t] ?? 0) + 1)))
    return Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 8)
  }, [journal])

  const shown = useMemo(() => {
    const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean)
    return journal
      .filter((e) => status === 'all' || e.status === status)
      .filter((e) => type === 'all' || e.type === type)
      .filter((e) => !tag || e.tags.includes(tag))
      .filter((e) => {
        if (!words.length) return true
        const hay = [e.content.title, e.content.creator, e.content.country, e.content.language, e.reviewTitle, e.body, e.tags.join(' ')].join(' ').toLowerCase()
        return words.every((w) => hay.includes(w))
      })
      .sort(SORTERS[sort])
  }, [journal, status, type, tag, q, sort])

  const groups = useMemo(() => {
    if (sort !== 'recent') return [{ key: 'all', label: null, items: shown }]
    const out = []
    shown.forEach((e) => {
      const k = monthKey(e.completedOn)
      const last = out[out.length - 1]
      if (last?.key === k) last.items.push(e)
      else out.push({ key: k, label: monthLabel(e.completedOn), items: [e] })
    })
    return out
  }, [shown, sort])

  const margins = useMemo(
    () => journal.filter((e) => e.status !== 'draft' && e.quote).sort(SORTERS.recent).slice(0, 3),
    [journal],
  )

  const open = (e, opts) => openReview(e.id, opts)
  const filtered = status !== 'all' || type !== 'all' || tag || q.trim()

  return (
    <>
      {/* ——— Cover page ——— */}
      <header className="relative overflow-hidden bg-gradient-to-br from-butter/70 via-ivory to-blush/60">
        <div aria-hidden className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full bg-lavender/60" />
        <div aria-hidden className="pointer-events-none absolute -bottom-24 left-1/3 hidden h-56 w-56 rounded-full bg-peach/50 md:block" />
        <div className="page-container relative grid items-end gap-10 py-12 sm:py-16 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <p className="mb-3 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-cocoa-soft">
              <Feather size={14} aria-hidden /> My Journal
            </p>
            <h1 className="text-balance text-5xl leading-[1.03] text-cocoa sm:text-6xl">
              Every story you’ve finished, <em className="font-normal italic text-cocoa-soft">in your own words.</em>
            </h1>
            <p className="mt-5 max-w-xl text-pretty text-lg text-cocoa-soft">
              A diary of books, films, dramas and anime — written in any language, kept private or shared on your profile.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button size="lg" icon={PenLine} onClick={() => openEditor()}>Create review</Button>
              <Button size="lg" variant="outline" href="#world" icon={Languages}>Read in other languages</Button>
            </div>
          </div>

          <dl className="grid grid-cols-3 gap-3 sm:gap-4" aria-label="Journal at a glance">
            <Stat tone="paper" value={stats.total} label="Entries" tilt="-rotate-2" />
            <Stat tone="sage" value={stats.published} label="Published" tilt="rotate-1" />
            <Stat tone="peach" value={stats.average ? stats.average.toFixed(1) : '—'} label="Avg. rating" tilt="-rotate-1" icon={Star} />
            <Stat tone="lavender" value={stats.languages} label="Languages" tilt="rotate-2" />
            <Stat tone="blush" value={stats.thisYear} label="This year" tilt="-rotate-1" />
            <Stat tone="butter" value={stats.drafts} label="Drafts" tilt="rotate-1" />
          </dl>
        </div>
      </header>

      <div className="page-container space-y-14 pb-4 pt-10 sm:space-y-16 sm:pt-12">
        {/* ——— Margin notes ——— */}
        {margins.length > 0 && (
          <section aria-label="From your margins">
            <SectionHeading eyebrow="From your margins" title="Scenes you wanted to keep" />
            <ul className="mt-6 grid gap-5 md:grid-cols-3">
              {margins.map((e, i) => {
                const th = THEMES[e.theme] ?? THEMES.butter
                return (
                  <li key={e.id}>
                    <button
                      type="button"
                      onClick={() => open(e)}
                      className={cn(
                        'relative block h-full w-full rounded-2xl border p-5 text-left shadow-soft transition-transform duration-300 hover:rotate-0 hover:-translate-y-0.5',
                        th.surface, th.edge, ['-rotate-1', 'rotate-1', '-rotate-[0.5deg]'][i],
                      )}
                    >
                      <Quote size={18} className={th.ink} aria-hidden />
                      <span lang={langCode(e.reviewLanguage)} className="mt-2 block line-clamp-4 text-pretty font-display text-[17px] italic leading-7 text-cocoa">{e.quote}</span>
                      <span className="mt-3 block text-xs font-semibold uppercase tracking-[0.12em] text-cocoa-soft">{e.content.title}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>
        )}

        {/* ——— The diary ——— */}
        <section aria-label="Your entries">
          <SectionHeading
            eyebrow="The diary"
            title="Your pages"
            action={<Button variant="soft" size="sm" icon={PenLine} onClick={() => openEditor()} className="hidden sm:inline-flex">Create review</Button>}
          />

          <div className="mt-6 space-y-4">
            <Tabs
              tabs={STATUS_TABS.map((t) => ({ ...t, label: `${t.label} · ${count(t.id)}` }))}
              value={status}
              onChange={(id) => setParam('status', id, 'all')}
              className="max-w-full sm:inline-flex"
            />
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative min-w-0 flex-1 basis-56">
                <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-cocoa-soft" aria-hidden />
                <input
                  type="search" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search your journal"
                  placeholder="Search titles, words, tags…"
                  className={cn(inputClass, 'h-10 rounded-full pl-11 [&::-webkit-search-cancel-button]:hidden')}
                />
              </div>
              <Select id="j-type" label="Type" value={type} onChange={(v) => setParam('type', v, 'all')} allLabel="All types" options={JOURNAL_TYPES.map((t) => ({ id: t.id, label: t.label }))} className="w-40" />
              <Select id="j-sort" label="Sort" value={sort} onChange={setSort} options={SORTS} className="w-44" />
            </div>
            {tagCounts.length > 0 && (
              <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1" aria-label="Filter by tag">
                {tagCounts.map(([t, n]) => (
                  <Chip key={t} active={tag === t} className="h-8 px-3 text-xs" onClick={() => setTag(tag === t ? null : t)}>#{t} · {n}</Chip>
                ))}
              </div>
            )}
          </div>

          <div className="mt-8">
            {journal.length === 0 ? (
              <EmptyState
                icon={Feather} tone="butter" title="Your journal is waiting"
                description="After you finish a book or a series, write it down here — a rating, a few lines, the scene you’ll remember."
                action={<Button icon={PenLine} onClick={() => openEditor()}>Write your first review</Button>}
              />
            ) : shown.length === 0 ? (
              <EmptyState
                icon={Search} tone="lavender" title="No pages match" description="Try another word, tab or tag."
                action={filtered && <Button variant="soft" onClick={() => { setQ(''); setTag(null); setParams({}, { replace: true }) }}>Clear filters</Button>}
              />
            ) : (
              <div className="space-y-12">
                {groups.map((g) => (
                  <div key={g.key}>
                    {g.label && (
                      <div className="mb-6 flex items-center gap-4">
                        <h3 className="font-display text-2xl italic text-cocoa-soft">{g.label}</h3>
                        <span className="h-px flex-1 bg-cocoa-line" aria-hidden />
                        <span className="text-xs text-cocoa-soft">{g.items.length} {g.items.length === 1 ? 'page' : 'pages'}</span>
                      </div>
                    )}
                    <Scrapbook>
                      {g.items.map((e) => <JournalCard key={e.id} entry={e} owner onOpen={open} />)}
                    </Scrapbook>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        <CommunityShelf onOpen={(e, o) => openReview(e, o)} />
      </div>
    </>
  )
}

const STAT_BG = { paper: 'bg-paper', sage: 'bg-sage', peach: 'bg-peach', lavender: 'bg-lavender', blush: 'bg-blush', butter: 'bg-butter' }
const Stat = ({ tone, value, label, tilt, icon: Icon }) => (
  <div className={cn('rounded-2xl border border-cocoa-line/60 p-4 shadow-soft', tilt, STAT_BG[tone])}>
    <dd className="flex items-center gap-1 font-display text-3xl leading-none text-cocoa">{value}{Icon && <Icon size={16} className="fill-butter-deep text-butter-deep" aria-hidden />}</dd>
    <dt className="mt-2 text-xs text-cocoa-soft">{label}</dt>
  </div>
)

/** Public reviews from other readers, in their own languages — every card has Translate. */
function CommunityShelf({ onOpen }) {
  const all = useMemo(() => buildCommunityReviews(), [])
  const [lang, setLang] = useState('all')
  const langs = useMemo(() => [...new Set(all.map((r) => r.reviewLanguage))], [all])
  const list = lang === 'all' ? all : all.filter((r) => r.reviewLanguage === lang)
  return (
    <section id="world" aria-label="Reviews from readers around the world" className="scroll-mt-24 border-t border-cocoa-line pt-14">
      <SectionHeading
        eyebrow="Around the world"
        title="Pages from other journals"
        subtitle="Public reviews, each in its writer’s own language. Press Translate to read one in yours — the original is always kept. (Sample reviews written for this prototype.)"
      />
      <div className="no-scrollbar -mx-1 mt-6 flex gap-2 overflow-x-auto px-1 pb-1" aria-label="Filter reviews by language">
        <Chip active={lang === 'all'} onClick={() => setLang('all')} className="h-9">All languages</Chip>
        {langs.map((l) => <Chip key={l} active={lang === l} onClick={() => setLang(l)} className="h-9">{l}</Chip>)}
      </div>
      <Scrapbook className="mt-8">
        {list.map((r) => <JournalCard key={r.id} entry={r} onOpen={onOpen} />)}
      </Scrapbook>
    </section>
  )
}
