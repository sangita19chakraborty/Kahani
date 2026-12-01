import { Link } from 'react-router-dom'
import { Check, Clock, MapPin, Users } from 'lucide-react'
import Button from '../ui/Button'
import { Badge } from '../ui/Chip'
import { useCommunity } from '../../context/useCommunity'
import { useToast } from '../../context/ToastContext'
import { dayLabel } from '../../utils/community'
import { TONES } from '../../utils/tones'
import { cn } from '../../utils/cn'

/** An upcoming club activity (watch party, live chat, book talk…) with an RSVP toggle. */
export default function ActivityCard({ activity: a, showClub = true, className }) {
  const { actions } = useCommunity()
  const toast = useToast()
  const [wd, ...rest] = dayLabel(a.date).split(' ')
  return (
    <article className={cn('card-surface flex gap-4 p-4', className)}>
      <div className={cn('flex h-[4.5rem] w-[4.5rem] shrink-0 flex-col items-center justify-center rounded-2xl text-cocoa', TONES[a.club.tone].bg)}>
        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-cocoa-soft">{wd}</span>
        <span className="text-center font-display text-lg leading-tight">{rest.join(' ')}</span>
      </div>
      <div className="min-w-0 flex-1">
        <Badge tone={a.club.tone} className="px-2 py-0.5 text-[11px]">{a.kind}</Badge>
        <h3 className="mt-1.5 line-clamp-2 font-sans text-[15px] font-semibold leading-snug text-cocoa">{a.title}</h3>
        {showClub && (
          <Link to={`/community/${a.club.id}`} className="mt-0.5 block truncate text-xs text-cocoa-soft underline-offset-2 hover:underline">{a.club.name}</Link>
        )}
        <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-cocoa-soft">
          <li className="inline-flex items-center gap-1"><Clock size={12} aria-hidden /> {a.time}</li>
          <li className="inline-flex items-center gap-1"><MapPin size={12} aria-hidden /> {a.where}</li>
          <li className="inline-flex items-center gap-1"><Users size={12} aria-hidden /> {a.going} going</li>
        </ul>
        <Button
          size="sm"
          variant={a.rsvped ? 'soft' : 'outline'}
          icon={a.rsvped ? Check : undefined}
          className="mt-3"
          aria-pressed={a.rsvped}
          aria-label={`${a.rsvped ? 'Cancel RSVP for' : 'RSVP to'} ${a.title}`}
          onClick={() => { actions('rsvp', { id: a.id }); toast(a.rsvped ? 'RSVP cancelled' : 'You’re going — see you there!') }}
        >
          {a.rsvped ? 'Going' : 'RSVP'}
        </Button>
      </div>
    </article>
  )
}
