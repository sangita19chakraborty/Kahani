import { MapPin, Languages, Globe, Sparkles, CalendarDays, Pencil, Eye, EyeOff } from 'lucide-react'
import { cn } from '../../utils/cn'
import { TONES } from '../../utils/tones'
import { Badge } from '../ui/Chip'
import Button from '../ui/Button'

/** Round avatar: uploaded photo when available, otherwise initials on a pastel tone. */
export function Avatar({ name, tone = 'blush', image, size = 'md', className }) {
  const initials = name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
  const sizes = { sm: 'h-9 w-9 text-sm', md: 'h-12 w-12 text-base', lg: 'h-16 w-16 text-xl', xl: 'h-28 w-28 text-4xl' }
  const base = cn('shrink-0 rounded-full border-4 border-paper shadow-soft', size === 'sm' || size === 'md' ? 'border-2' : '', sizes[size], className)
  if (image) return <img src={image} alt="" className={cn(base, 'object-cover')} />
  return (
    <div aria-hidden className={cn(base, 'grid place-items-center font-display font-medium text-cocoa', TONES[tone].bg)}>
      {initials}
    </div>
  )
}

const joinedLabel = (iso) =>
  new Date(iso).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })

function FavRow({ icon: Icon, label, items, tone }) {
  if (!items.length) return null
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="inline-flex w-28 shrink-0 items-center gap-1.5 text-sm text-cocoa-soft">
        <Icon size={15} aria-hidden /> {label}
      </span>
      {items.map((i) => (
        <Badge key={i} tone={tone}>{i}</Badge>
      ))}
    </div>
  )
}

/**
 * Profile header: photo, name, @username, bio, location, followers/following,
 * favourite countries / languages / genres. `publicView` hides owner-only controls.
 */
export default function ProfileCard({ profile, publicView = false, onEdit, onTogglePublic, className }) {
  return (
    <section className={cn('card-surface overflow-hidden', className)}>
      <div className="relative h-32 overflow-hidden bg-gradient-to-r from-blush via-lavender to-sage sm:h-44" aria-hidden>
        <div className="absolute -right-10 -top-16 h-56 w-56 rounded-full bg-paper/30" />
        <div className="absolute bottom-[-4rem] left-1/3 h-40 w-40 rounded-full bg-butter/60" />
      </div>
      <div className="px-6 pb-8 sm:px-10">
        <div className="relative z-10 -mt-14 flex flex-wrap items-end justify-between gap-4">
          <Avatar name={profile.name} tone={profile.tone} image={profile.avatar} size="xl" className="-mt-0" />
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" icon={publicView ? EyeOff : Eye} onClick={onTogglePublic} aria-pressed={publicView}>
              {publicView ? 'Back to my view' : 'Preview public view'}
            </Button>
            {!publicView && (
              <Button size="sm" icon={Pencil} onClick={onEdit}>Edit profile</Button>
            )}
          </div>
        </div>

        <div className="mt-5 grid gap-8 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <h1 className="text-4xl leading-tight text-cocoa">{profile.name}</h1>
            <p className="text-[15px] text-cocoa-soft">@{profile.username}</p>
            {profile.bio && <p className="mt-4 max-w-xl text-pretty text-[16px] leading-relaxed text-cocoa">{profile.bio}</p>}
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-cocoa-soft">
              {profile.location && (
                <span className="inline-flex items-center gap-1.5"><MapPin size={15} aria-hidden /> {profile.location}</span>
              )}
              <span className="inline-flex items-center gap-1.5"><CalendarDays size={15} aria-hidden /> Joined {joinedLabel(profile.joinedAt)}</span>
            </div>
            <dl className="mt-6 flex gap-8">
              <div>
                <dd className="font-display text-3xl text-cocoa">{profile.followers.toLocaleString()}</dd>
                <dt className="text-sm text-cocoa-soft">Followers</dt>
              </div>
              <div>
                <dd className="font-display text-3xl text-cocoa">{profile.following.toLocaleString()}</dd>
                <dt className="text-sm text-cocoa-soft">Following</dt>
              </div>
            </dl>
          </div>

          <div className="space-y-3 rounded-3xl bg-ivory-deep/70 p-5">
            <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-cocoa-soft">Taste</h2>
            <FavRow icon={Globe} label="Countries" items={profile.favCountries} tone="sage" />
            <FavRow icon={Languages} label="Languages" items={profile.favLanguages} tone="lavender" />
            <FavRow icon={Sparkles} label="Genres" items={profile.favGenres} tone="butter" />
            {!profile.favCountries.length && !profile.favLanguages.length && !profile.favGenres.length && (
              <p className="text-sm text-cocoa-soft">Add your favourite countries, languages and genres to tune your recommendations.</p>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
