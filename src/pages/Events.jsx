import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Bookmark, CalendarCheck, Compass, List, Map as MapIcon, Info } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import SectionHeading from '../components/ui/SectionHeading'
import Tabs from '../components/ui/Tabs'
import Select from '../components/ui/Select'
import EmptyState from '../components/ui/EmptyState'
import Button from '../components/ui/Button'
import { Segmented } from '../components/ui/Inputs'
import EventCard from '../components/cards/EventCard'
import LocationPanel from '../components/events/LocationPanel'
import EventFilters from '../components/events/EventFilters'
import MeetPeople from '../components/events/MeetPeople'
import { useEventFilters } from '../components/events/useEventFilters'
import { useEvents } from '../context/useEvents'
import { useUserData } from '../context/UserDataContext'
import { filterEvents } from '../utils/events'

const EventMap = lazy(() => import('../components/events/EventMap'))

export default function Events() {
  const { events, saved, goingTo, place } = useEvents()
  const { settings } = useUserData()
  const { filters, view, tab, set, setView, setTab, clear, active } = useEventFilters()
  const [sort, setSort] = useState('auto')
  const [selected, setSelected] = useState(null)
  const [peopleFor, setPeopleFor] = useState(null)
  const listRef = useRef(null)
  const hasPlace = Boolean(place.point)

  const results = useMemo(() => {
    const list = filterEvents(events, filters)
    const byNearest = (sort === 'nearest' || (sort === 'auto' && hasPlace))
    return [...list].sort((a, b) => (byNearest && hasPlace ? a.distanceKm - b.distanceKm : a.start - b.start))
  }, [events, filters, sort, hasPlace])

  // When a location is first chosen, pre-fill the distance filter with the preferred radius (Settings → Location).
  const appliedFor = useRef(null)
  useEffect(() => {
    if (!hasPlace) { appliedFor.current = null; return }
    if (appliedFor.current === place.status) return
    appliedFor.current = place.status
    if (settings.location.radiusKm && filters.dist === 'any') set('dist', String(settings.location.radiusKm))
  }, [hasPlace, place.status]) // eslint-disable-line react-hooks/exhaustive-deps

  // Drop a distance filter if the location is cleared.
  useEffect(() => { if (!hasPlace && filters.dist !== 'any') set('dist', 'any') }, [hasPlace, filters.dist, set])
  // Keep the selected map pin valid.
  useEffect(() => { if (selected && !results.some((e) => e.id === selected)) setSelected(null) }, [results, selected])
  useEffect(() => {
    if (selected && view === 'map') document.getElementById(`card-${selected}`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [selected, view])

  const peopleOptions = useMemo(() => {
    const seen = new Set()
    return [...goingTo, ...results.slice(0, 6)].filter((e) => !seen.has(e.id) && seen.add(e.id)).slice(0, 8)
  }, [goingTo, results])
  const peopleEvent = peopleOptions.find((e) => e.id === peopleFor) ?? peopleOptions[0]

  const tabs = [
    { id: 'discover', label: 'Discover' },
    { id: 'saved', label: `Saved (${saved.length})` },
    { id: 'going', label: `Going (${goingTo.length})` },
  ]
  const origin = place.point

  return (
    <>
      <PageHeader tone="sage" eyebrow="Events" title="Turn favourite stories into real friendships"
        subtitle="Book fairs, screenings, language exchanges and fan gatherings — find the ones near you, and the people going.">
        <p className="inline-flex max-w-3xl items-start gap-2 rounded-2xl bg-paper/70 px-4 py-3 text-sm text-cocoa">
          <Info size={16} className="mt-0.5 shrink-0" aria-hidden />
          <span><strong>Sample listings.</strong> Every event, venue, organiser and link on this page is made up for the demo — none are real or verified, and RSVPs aren’t sent to anyone.</span>
        </p>
      </PageHeader>

      <div className="page-container space-y-10 pt-10 pb-4">
        <LocationPanel />
        <Tabs tabs={tabs} value={tab} onChange={setTab} className="max-w-full sm:w-fit" />

        {tab === 'discover' && (
          <section aria-labelledby="discover-h" className="space-y-6">
            <h2 id="discover-h" className="sr-only">Discover events</h2>
            <EventFilters f={filters} set={set} clear={clear} active={active} hasPlace={hasPlace} />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-cocoa-soft" aria-live="polite"><strong className="text-cocoa">{results.length}</strong> {results.length === 1 ? 'event' : 'events'}{hasPlace ? ' · nearest first' : ' · soonest first'}</p>
              <div className="flex items-center gap-2">
                <Select id="sort" label="Sort events" value={sort} onChange={setSort} options={[{ id: 'auto', label: hasPlace ? 'Nearest first' : 'Soonest first' }, { id: 'soon', label: 'Soonest first' }, ...(hasPlace ? [{ id: 'nearest', label: 'Nearest first' }] : [])]} className="w-40" />
                <Segmented label="View" value={view} onChange={setView} options={[{ id: 'list', label: 'List', icon: List }, { id: 'map', label: 'Map', icon: MapIcon }]} />
              </div>
            </div>

            {results.length === 0 ? (
              <EmptyState icon={Compass} tone="peach" title="No events match" description="Try a wider distance, another date or fewer categories — or clear the filters."
                action={<Button onClick={clear}>Clear filters</Button>} />
            ) : view === 'list' ? (
              <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-2" ref={listRef}>{results.map((ev) => <EventCard key={ev.id} event={ev} />)}</div>
            ) : (
              <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1fr)_26rem]">
                <div className="lg:sticky lg:top-24 lg:self-start">
                  <Suspense fallback={<div className="grid h-[55vh] place-items-center rounded-4xl bg-sage/40 text-sm text-cocoa-soft">Loading map…</div>}>
                    <EventMap events={results} selectedId={selected} onSelect={setSelected} origin={origin} className="h-[55vh] min-h-[22rem] overflow-hidden rounded-4xl border border-cocoa-line lg:h-[calc(100vh-8rem)]" />
                  </Suspense>
                  <p className="mt-2 text-xs text-cocoa-soft">Map © OpenStreetMap contributors. Pins are sample venues. Choose a pin to highlight its card.</p>
                </div>
                <div className="space-y-3 lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto lg:pr-1" aria-label="Events on the map">
                  {results.map((ev) => <EventCard key={ev.id} id={`card-${ev.id}`} event={ev} compact selected={ev.id === selected} onMouseEnter={() => setSelected(ev.id)} />)}
                </div>
              </div>
            )}
          </section>
        )}

        {tab === 'saved' && <MyList title="Saved events" list={saved} icon={Bookmark} empty="Nothing saved yet" hint="Tap the bookmark on any event to keep it here." onBrowse={() => setTab('discover')} />}
        {tab === 'going' && <MyList title="Your upcoming events" list={[...goingTo].sort((a, b) => a.start - b.start)} icon={CalendarCheck} empty="No RSVPs yet" hint="RSVP to an event and it will show up here, in date order." onBrowse={() => setTab('discover')} />}
      </div>

      {peopleEvent && (
        <section aria-labelledby="people-h" className="mt-12 bg-lavender/40 py-14">
          <div className="page-container">
            <SectionHeading eyebrow="Social" title={<span id="people-h">Meet People With Similar Interests</span>} subtitle="Members who’d be at the same event as you. Say hi before you go."
              action={<Select id="people-event" label="Choose an event" value={peopleEvent.id} onChange={setPeopleFor} options={peopleOptions.map((e) => ({ id: e.id, label: e.title }))} className="w-56 sm:w-72" />} />
            <div className="mt-8"><MeetPeople key={peopleEvent.id} event={peopleEvent} /></div>
          </div>
        </section>
      )}
    </>
  )
}

function MyList({ title, list, icon, empty, hint, onBrowse }) {
  return (
    <section aria-label={title} className="space-y-5">
      {list.length ? <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-2">{list.map((ev) => <EventCard key={ev.id} event={ev} />)}</div>
        : <EmptyState icon={icon} tone="lavender" title={empty} description={hint} action={<Button onClick={onBrowse}>Discover events</Button>} />}
    </section>
  )
}
