import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { SearchX } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import SectionHeading from '../components/ui/SectionHeading'
import Tabs from '../components/ui/Tabs'
import EmptyState from '../components/ui/EmptyState'
import MediaCard from '../components/cards/MediaCard'
import ClubCard from '../components/cards/ClubCard'
import EventCard from '../components/cards/EventCard'
import { Avatar } from '../components/cards/ProfileCard'
import Button from '../components/ui/Button'
import { useGlobalSearch } from '../context/useGlobalSearch'
import { SEARCH_GROUPS, personPath } from '../utils/search'

/** Global search results — books, movies, series & dramas, people, clubs and events, with a tab per kind. */
export default function Search() {
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const res = useGlobalSearch(q)
  const total = SEARCH_GROUPS.reduce((n, g) => n + res[g.id].length, 0)
  const tab = SEARCH_GROUPS.some((g) => g.id === params.get('in')) ? params.get('in') : 'all'
  const setTab = (t) => { const n = new URLSearchParams(params); t === 'all' ? n.delete('in') : n.set('in', t); setParams(n, { replace: true }) }
  const tabs = useMemo(() => [{ id: 'all', label: `All (${total})` }, ...SEARCH_GROUPS.map((g) => ({ id: g.id, label: `${g.label} (${res[g.id].length})` }))], [res, total])
  const groups = SEARCH_GROUPS.filter((g) => res[g.id].length && (tab === 'all' || tab === g.id))
  const PREVIEW = 6

  return (
    <>
      <PageHeader tone="peach" eyebrow="Search" title={q ? `Results for “${q}”` : 'Search Kahani'}
        subtitle={q ? `${total} ${total === 1 ? 'result' : 'results'} across books, films, series & dramas, people, clubs and events.` : 'Use the search box above to find a book, film, drama, person, club or event.'} />
      <div className="page-container space-y-12 py-10">
        {q && <Tabs tabs={tabs} value={tab} onChange={setTab} className="max-w-full" />}
        {q && total === 0 && <EmptyState icon={SearchX} tone="lavender" title="Nothing found" description="Try a different spelling, a title in another language, or fewer words." action={<Button to="/discover">Browse Discover</Button>} />}
        {groups.map((g) => {
          const list = tab === 'all' ? res[g.id].slice(0, PREVIEW) : res[g.id]
          return (
            <section key={g.id} aria-labelledby={`s-${g.id}`}>
              <SectionHeading title={<span id={`s-${g.id}`}>{g.label}</span>} subtitle={`${res[g.id].length} found`}
                action={tab === 'all' && res[g.id].length > PREVIEW ? <Button variant="ghost" size="sm" onClick={() => setTab(g.id)}>See all {res[g.id].length}</Button> : null} />
              {['books', 'movies', 'series'].includes(g.id) && <div className="mt-6 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6">{list.map((it) => <MediaCard key={it.id} item={it} />)}</div>}
              {g.id === 'users' && (
                <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {list.map((p) => (
                    <li key={p.id}><Link to={personPath(p)} className="flex items-center gap-4 rounded-3xl bg-paper p-4 shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-lift">
                      <Avatar name={p.name} tone={p.tone} image={p.avatar} size="md" />
                      <span className="min-w-0"><span className="block truncate font-medium text-cocoa">{p.name}{p.you && <span className="ml-2 text-xs font-normal text-cocoa-soft">(you)</span>}</span><span className="block truncate text-sm text-cocoa-soft">@{p.username} · {p.place}</span><span className="block truncate text-xs text-cocoa-soft">{(p.languages ?? []).join(' · ')}</span></span>
                    </Link></li>
                  ))}
                </ul>
              )}
              {g.id === 'clubs' && <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{list.map((c) => <ClubCard key={c.id} club={c} />)}</div>}
              {g.id === 'events' && <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-2">{list.map((e) => <EventCard key={e.id} event={e} />)}</div>}
            </section>
          )
        })}
      </div>
    </>
  )
}
