import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Compass } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import LibraryItemCard from '../components/library/LibraryItemCard'
import Tabs from '../components/ui/Tabs'
import Chip from '../components/ui/Chip'
import Select from '../components/ui/Select'
import EmptyState from '../components/ui/EmptyState'
import Button from '../components/ui/Button'
import { useUserData } from '../context/UserDataContext'
import { KIND_META, STATUSES, STATUS_META, kindOf, percentOf, statusIcon, statusLabel } from '../utils/library'

const SORTS = [
  { id: 'updated', label: 'Recently updated' },
  { id: 'added', label: 'Recently added' },
  { id: 'title', label: 'Title A–Z' },
  { id: 'year', label: 'Newest release' },
  { id: 'progress', label: 'Most progress' },
]
const SORTERS = {
  updated: (a, b) => b.updatedAt - a.updatedAt,
  added: (a, b) => b.addedAt - a.addedAt,
  title: (a, b) => a.item.title.localeCompare(b.item.title),
  year: (a, b) => b.item.year - a.item.year,
  progress: (a, b) => percentOf(b.progress) - percentOf(a.progress),
}

/**
 * My Library: a Reading Library (books) and a Watching Library (films, series, dramas, anime,
 * documentaries), each split by status. View state lives in the URL (?kind=&status=).
 */
export default function Library() {
  const { entries } = useUserData()
  const [params, setParams] = useSearchParams()
  const kind = params.get('kind') === 'watching' ? 'watching' : 'reading'
  const status = STATUSES.includes(params.get('status')) ? params.get('status') : 'current'
  const [sort, setSort] = useState('updated')

  const inKind = useMemo(() => entries.filter((e) => kindOf(e.item) === kind), [entries, kind])
  const count = (s) => inKind.filter((e) => e.status === s).length
  const shown = useMemo(() => inKind.filter((e) => e.status === status).sort(SORTERS[sort]), [inKind, status, sort])
  const total = (k) => entries.filter((e) => kindOf(e.item) === k).length

  const go = (next) => setParams({ kind, status, ...next }, { replace: true })
  const StatusIcon = statusIcon(status, kind)

  return (
    <>
      <PageHeader
        tone="sage"
        eyebrow="My Library"
        title="Everything you’re reading and watching"
        subtitle="Two shelves, five stages each. Add titles from Discover with the bookmark on any card."
        action={<Button to="/discover" icon={Compass} className="hidden sm:inline-flex">Add from Discover</Button>}
      />

      <div className="page-container pt-10">
        <Tabs
          tabs={[
            { id: 'reading', label: `${KIND_META.reading.label} · ${total('reading')}` },
            { id: 'watching', label: `${KIND_META.watching.label} · ${total('watching')}` },
          ]}
          value={kind}
          onChange={(k) => setParams({ kind: k, status }, { replace: true })}
          className="max-w-full sm:inline-flex"
        />

        <div className="no-scrollbar -mx-4 mt-6 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label="Status">
          {STATUSES.map((s) => (
            <Chip key={s} icon={statusIcon(s, kind)} active={status === s} onClick={() => go({ status: s })}>
              {statusLabel(s, kind)}
              <span className={status === s ? 'text-ivory/70' : 'text-cocoa-muted'}>{count(s)}</span>
            </Chip>
          ))}
        </div>

        <div className="mb-6 mt-6 flex items-center justify-between gap-4">
          <p className="text-sm text-cocoa-soft" aria-live="polite">
            {shown.length} {shown.length === 1 ? 'title' : 'titles'} · {statusLabel(status, kind)}
          </p>
          <Select id="library-sort" label="Sort by" value={sort} onChange={setSort} options={SORTS} className="w-48" />
        </div>

        {shown.length ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4 xl:grid-cols-5">
            {shown.map((e) => (
              <LibraryItemCard key={e.itemId} entry={e} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={StatusIcon}
            tone={STATUS_META[status].tone}
            title={`Nothing in “${statusLabel(status, kind)}” yet`}
            description={`Find something to ${KIND_META[kind].verb} on Discover and save it with the bookmark on its card.`}
            action={<Button to={KIND_META[kind].browse} variant="soft" icon={Compass}>Browse {kind === 'reading' ? 'books' : 'films & series'}</Button>}
          />
        )}
      </div>
    </>
  )
}
