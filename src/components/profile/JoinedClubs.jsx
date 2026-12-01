import { Link } from 'react-router-dom'
import { Users } from 'lucide-react'
import { useCommunity } from '../../context/useCommunity'
import { TONES } from '../../utils/tones'
import { cn } from '../../utils/cn'
import EmptyState from '../ui/EmptyState'
import Button from '../ui/Button'

/** Clubs the user has joined or created — each links to its club page. */
export default function JoinedClubs({ clubIds }) {
  const { clubById } = useCommunity()
  const clubs = clubIds.map((id) => clubById[id]).filter(Boolean)
  if (!clubs.length) {
    return (
      <EmptyState
        icon={Users}
        tone="lavender"
        title="No communities yet"
        description="Join a language club to talk about what you’re reading and watching."
        action={<Button to="/community" variant="soft">Browse clubs</Button>}
      />
    )
  }
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {clubs.map((c) => (
        <li key={c.id}>
          <Link to={`/community/${c.id}`} className={cn('flex h-full flex-col rounded-3xl p-5 transition-all hover:-translate-y-0.5 hover:shadow-lift', TONES[c.tone].bg)}>
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-cocoa-soft">{c.language}</span>
            <span className="mt-2 font-display text-xl leading-tight text-cocoa">{c.name}</span>
            <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm text-cocoa-soft">
              <Users size={14} aria-hidden /> {c.memberCount.toLocaleString()} members
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
