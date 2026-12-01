import { Bookmark, BookmarkCheck, Check, CalendarPlus, Share2, Ticket } from 'lucide-react'
import Button from '../ui/Button'
import { useEventActions } from './useEventActions'
import { cn } from '../../utils/cn'

/** RSVP (with cancel) + save + share, in a compact (card) or full (detail page) layout. */
export default function EventButtons({ event, full = false, className }) {
  const a = useEventActions(event)
  const size = full ? 'md' : 'sm'
  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      {event.going ? (
        <Button size={size} variant="outline" icon={Check} onClick={a.cancel} aria-label={`You’re going to ${event.title}. Cancel RSVP`}>Going · Cancel RSVP</Button>
      ) : (
        <Button size={size} icon={Ticket} disabled={event.full} onClick={a.rsvp} aria-label={`RSVP to ${event.title}`}>{event.full ? 'Event full' : 'RSVP'}</Button>
      )}
      <Button size={size} variant={event.saved ? 'soft' : 'ghost'} icon={event.saved ? BookmarkCheck : Bookmark} aria-pressed={event.saved} onClick={a.toggleSave} aria-label={`${event.saved ? 'Unsave' : 'Save'} ${event.title}`}>{full || event.saved ? (event.saved ? 'Saved' : 'Save') : ''}</Button>
      <Button size={size} variant="ghost" icon={Share2} onClick={a.share} aria-label={`Share ${event.title}`}>{full ? 'Share' : ''}</Button>
      {full && <Button size={size} variant="ghost" icon={CalendarPlus} onClick={a.calendar}>Add to calendar</Button>}
    </div>
  )
}
