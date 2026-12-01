import { lazy, Suspense, useEffect, useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, CalendarDays, ExternalLink, Globe2, Languages, MapPin, Navigation, Tag, Users, Info, Compass } from 'lucide-react'
import Button from '../components/ui/Button'
import { Badge } from '../components/ui/Chip'
import EmptyState from '../components/ui/EmptyState'
import SectionHeading from '../components/ui/SectionHeading'
import EventPoster from '../components/events/EventPoster'
import EventButtons from '../components/events/EventButtons'
import MeetPeople from '../components/events/MeetPeople'
import EventCard from '../components/cards/EventCard'
import { useEvents } from '../context/useEvents'
import { CATEGORY_BY_ID } from '../data/eventCategories'
import { CLUB_BY_ID } from '../data/clubs'
import { formatPrice, fullDate, osmLink, relativeDay, timeRange } from '../utils/events'
import { formatDistance } from '../utils/geo'

const EventMap = lazy(() => import('../components/events/EventMap'))

export default function EventDetail() {
  const { id } = useParams()
  const { byId, events, place } = useEvents()
  const ev = byId[id]
  useEffect(() => { window.scrollTo(0, 0) }, [id])
  const related = useMemo(() => ev ? events.filter((e) => e.id !== ev.id && (e.cityId === ev.cityId || e.category === ev.category)).sort((a, b) => Number(b.cityId === ev.cityId) - Number(a.cityId === ev.cityId) || a.start - b.start).slice(0, 2) : [], [events, ev])

  if (!ev) {
    return <div className="page-container py-20"><EmptyState icon={Compass} tone="peach" title="We couldn’t find that event" description="It may have already happened, or the link is old." action={<Button to="/events">Back to events</Button>} /></div>
  }
  const cat = CATEGORY_BY_ID[ev.category]
  const club = ev.clubId ? CLUB_BY_ID[ev.clubId] : null
  const facts = [
    { icon: CalendarDays, label: 'When', value: `${fullDate(ev.start)}`, sub: `${timeRange(ev.start, ev.end)} · local time · ${relativeDay(ev.start)}` },
    { icon: MapPin, label: 'Where', value: ev.venue, sub: ev.address },
    { icon: Tag, label: 'Price', value: formatPrice(ev.price), sub: ev.price ? 'Pay at the door or via the organiser (sample)' : 'No ticket needed' },
    { icon: Languages, label: 'Language', value: ev.language, sub: 'Main language of the event' },
    { icon: Users, label: 'Going', value: `${ev.goingCount.toLocaleString()}${ev.capacity ? ` of ${ev.capacity.toLocaleString()} places` : ''}`, sub: ev.full ? 'This event is full' : ev.capacity ? `${Math.max(0, ev.capacity - ev.goingCount).toLocaleString()} left` : 'Open attendance' },
  ]
  return (
    <div className="pb-20">
      <div className="page-container pt-6"><Link to="/events" className="inline-flex items-center gap-1.5 text-sm text-cocoa-soft hover:text-cocoa"><ArrowLeft size={15} aria-hidden /> All events</Link></div>

      <div className="page-container mt-4 grid gap-8 lg:grid-cols-[18rem_1fr]">
        <div className="mx-auto w-full max-w-[18rem] lg:mx-0"><EventPoster event={ev} size="hero" className="shadow-lift" /></div>
        <header className="min-w-0">
          <div className="flex flex-wrap gap-2">
            <Badge tone={cat.tone} icon={cat.icon}>{cat.label}</Badge>
            <Badge tone={ev.price ? 'butter' : 'sage'}>{formatPrice(ev.price)}</Badge>
            <Badge tone="lavender" icon={Globe2}>{ev.city}, {ev.country}</Badge>
            {ev.distanceKm != null && <Badge tone="peach" icon={Navigation}>{formatDistance(ev.distanceKm)} away</Badge>}
          </div>
          <h1 className="mt-4 text-balance text-4xl leading-tight text-cocoa sm:text-5xl">{ev.title}</h1>
          <p className="mt-2 text-sm text-cocoa-soft">Hosted by {ev.organizer}</p>
          <p className="mt-4 max-w-2xl text-pretty text-[17px] leading-relaxed text-cocoa-soft">{ev.description}</p>
          <EventButtons event={ev} full className="mt-6" />
          <div className="mt-4 flex flex-wrap gap-3">
            {ev.registration ? <Button href={ev.registration} target="_blank" rel="noopener noreferrer" variant="outline" iconRight={ExternalLink}>Registration page (sample link)</Button>
              : <p className="text-sm text-cocoa-soft">No registration needed — just turn up (sample).</p>}
            {club && <Button to={`/community/${club.id}`} variant="ghost">Discuss in {club.name}</Button>}
          </div>
          <p className="mt-5 inline-flex max-w-2xl items-start gap-2 rounded-2xl bg-butter/50 px-4 py-3 text-sm text-cocoa"><Info size={16} className="mt-0.5 shrink-0" aria-hidden /> Sample listing for the demo — this event, venue and link aren’t real or verified. Registration links point to a placeholder page.</p>
        </header>
      </div>

      <div className="page-container mt-12 grid gap-8 lg:grid-cols-2">
        <dl className="grid content-start gap-3">
          {facts.map((f) => (
            <div key={f.label} className="flex gap-4 rounded-3xl bg-paper p-4 shadow-soft">
              <f.icon size={20} className="mt-0.5 shrink-0 text-cocoa-soft" aria-hidden />
              <div className="min-w-0"><dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-cocoa-soft">{f.label}</dt><dd className="font-medium text-cocoa">{f.value}</dd><dd className="text-sm text-cocoa-soft">{f.sub}</dd></div>
            </div>
          ))}
        </dl>
        <div>
          <Suspense fallback={<div className="grid h-80 place-items-center rounded-4xl bg-sage/40 text-sm text-cocoa-soft">Loading map…</div>}>
            <EventMap events={[ev]} selectedId={ev.id} origin={place.point} single className="h-80 overflow-hidden rounded-4xl border border-cocoa-line lg:h-full lg:min-h-[22rem]" />
          </Suspense>
          <p className="mt-2 text-xs text-cocoa-soft"><a href={osmLink(ev)} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">Open in OpenStreetMap</a> · Map © OpenStreetMap contributors</p>
        </div>
      </div>

      <section aria-labelledby="people-h" className="mt-14 bg-lavender/40 py-12">
        <div className="page-container">
          <SectionHeading eyebrow="Social" title={<span id="people-h">Meet People With Similar Interests</span>} subtitle="Members who’d be at this event." />
          <div className="mt-8"><MeetPeople event={ev} /></div>
        </div>
      </section>

      {related.length > 0 && (
        <section aria-labelledby="rel-h" className="page-container mt-14">
          <SectionHeading eyebrow="More" title={<span id="rel-h">You might also like</span>} />
          <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-2">{related.map((r) => <EventCard key={r.id} event={r} />)}</div>
        </section>
      )}
    </div>
  )
}
