import { Link } from 'react-router-dom'
import { Clock, MapPin, Navigation, Users } from 'lucide-react'
import EventPoster from '../events/EventPoster'
import EventButtons from '../events/EventButtons'
import { Badge } from '../ui/Chip'
import { CATEGORY_BY_ID } from '../../data/eventCategories'
import { formatPrice, relativeDay, timeRange, fullDate } from '../../utils/events'
import { formatDistance } from '../../utils/geo'
import { cn } from '../../utils/cn'

/**
 * Event listing card: generated poster, category, price, date/time, venue, distance, going count,
 * and RSVP / save / share. The title links to the event page; buttons sit above the link overlay.
 */
export default function EventCard({ event, selected = false, compact = false, className, ...rest }) {
  const cat = CATEGORY_BY_ID[event.category]
  return (
    <article {...rest} className={cn('group relative flex min-w-0 gap-4 rounded-3xl bg-paper p-3 shadow-soft transition-all duration-300 hover:shadow-lift sm:gap-5 sm:p-4', selected && 'ring-2 ring-cocoa', className)}>
      <div className={cn('shrink-0', compact ? 'w-24 sm:w-28' : 'w-28 sm:w-40')}><EventPoster event={event} /></div>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge tone={cat.tone} icon={cat.icon}>{cat.label}</Badge>
          <Badge tone={event.price ? 'butter' : 'sage'}>{formatPrice(event.price)}</Badge>
          <span className="text-xs font-medium text-cocoa-soft">{relativeDay(event.start)}</span>
        </div>
        <h3 className="mt-2 line-clamp-2 text-lg leading-snug text-cocoa sm:text-xl">
          <Link to={`/events/${event.id}`} className="after:absolute after:inset-0 after:rounded-3xl focus-visible:outline-none">{event.title}</Link>
        </h3>
        <ul className="mt-2 space-y-1 text-sm text-cocoa-soft">
          <li className="flex items-center gap-1.5"><Clock size={14} className="shrink-0" aria-hidden /> <span className="min-w-0 truncate">{fullDate(event.start)} · {timeRange(event.start, event.end)}</span></li>
          <li className="flex items-center gap-1.5"><MapPin size={14} className="shrink-0" aria-hidden /> <span className="min-w-0 truncate">{event.venue} · {event.city}</span></li>
          <li className="flex flex-wrap items-center gap-x-4 gap-y-1">
            {event.distanceKm != null && <span className="inline-flex items-center gap-1.5 font-medium text-cocoa"><Navigation size={14} aria-hidden /> {formatDistance(event.distanceKm)} away</span>}
            <span className="inline-flex items-center gap-1.5"><Users size={14} aria-hidden /> {event.goingCount.toLocaleString()} going</span>
          </li>
        </ul>
        {!compact && <p className="mt-2 line-clamp-2 hidden text-sm text-cocoa-soft sm:block">{event.description}</p>}
        <EventButtons event={event} className="relative z-10 mt-auto pt-3" />
      </div>
    </article>
  )
}
