import { Link } from 'react-router-dom'
import { Globe, Lock, MapPin, Users } from 'lucide-react'
import ClubCover from '../community/ClubCover'
import JoinButton from '../community/JoinButton'
import { Badge } from '../ui/Chip'
import { CLUB_KINDS } from '../../data/clubs'
import { TONES } from '../../utils/tones'
import { cn } from '../../utils/cn'

const KIND = Object.fromEntries(CLUB_KINDS.map((k) => [k.id, k.singular]))

/**
 * Club tile: cover, name, language + focus, description, member count and a quick join button.
 * The whole card links to the club page; the join button sits above the link.
 * `reason` (optional) explains a recommendation, e.g. "You like Korean".
 */
export default function ClubCard({ club, reason, className }) {
  return (
    <article className={cn('group relative flex h-full flex-col overflow-hidden rounded-3xl bg-paper shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lift', className)}>
      <div className="relative">
        <ClubCover club={club} ratio="aspect-[16/7]" glyphSize="text-6xl" />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <Badge tone="blush" className="bg-paper/85">{KIND[club.kind]}</Badge>
          {club.private && <Badge tone="lavender" icon={Lock} className="bg-paper/85">Private</Badge>}
        </div>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-xl leading-tight text-cocoa">
          <Link to={`/community/${club.id}`} className="after:absolute after:inset-0 focus-visible:outline-none">
            {club.name}
          </Link>
        </h3>
        <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-cocoa-soft">
          <span className="inline-flex items-center gap-1"><Globe size={12} aria-hidden /> {club.language}</span>
          <span className="inline-flex items-center gap-1"><MapPin size={12} aria-hidden /> {club.country}</span>
        </p>
        <p className="mt-3 line-clamp-2 flex-1 text-pretty text-[15px] text-cocoa-soft">{club.description}</p>
        {reason && <p className={cn('mt-3 inline-flex w-fit rounded-full px-2.5 py-1 text-xs font-medium text-cocoa', TONES[club.tone].bg)}>✦ {reason}</p>}
        <div className="relative z-10 mt-4 flex items-center justify-between gap-3 border-t border-cocoa-line pt-4">
          <span className="inline-flex items-center gap-1.5 text-sm text-cocoa-soft">
            <Users size={14} aria-hidden /> {club.memberCount.toLocaleString()} <span className="sr-only">members</span>
          </span>
          <JoinButton club={club} />
        </div>
      </div>
    </article>
  )
}
