import { useMemo } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { ArrowLeft, Check, Languages, MapPin, UserPlus, UserRound } from 'lucide-react'
import Button from '../components/ui/Button'
import { Badge } from '../components/ui/Chip'
import EmptyState from '../components/ui/EmptyState'
import SectionHeading from '../components/ui/SectionHeading'
import { Avatar } from '../components/cards/ProfileCard'
import JournalCard from '../components/journal/JournalCard'
import Scrapbook from '../components/journal/Scrapbook'
import { useUserData } from '../context/UserDataContext'
import { useDialogs } from '../context/DialogsContext'
import { useToast } from '../context/ToastContext'
import { useReactions } from '../context/useReactions'
import { buildCommunityReviews } from '../data/communityReviews'
import { peopleDirectory } from '../utils/search'

/** /u/:username — another member's public profile: who they are, what they love, and their public reviews. */
export default function Member() {
  const { username } = useParams()
  const { profile, community, actions } = useUserData()
  const { openReview } = useDialogs()
  const toast = useToast()
  const reactions = useReactions()
  const person = useMemo(() => peopleDirectory(profile).find((p) => p.username.toLowerCase() === username.toLowerCase()), [profile, username])
  const reviews = useMemo(() => buildCommunityReviews().filter((r) => r.author.username.toLowerCase() === username.toLowerCase()), [username])

  if (person?.you) return <Navigate to="/profile?view=public" replace />
  if (!person) return <div className="page-container py-20"><EmptyState icon={UserRound} tone="peach" title="We couldn’t find that member" description="They may have changed their username." action={<Button to="/community">Back to Community</Button>} /></div>

  const following = (community.following ?? []).includes(person.id)
  const toggle = () => {
    if (following) { actions.community('unfollow', { id: person.id }); toast(`Unfollowed ${person.name}`) }
    else { actions.community('follow', { id: person.id }); reactions.afterFollow(person); toast(`Following ${person.name}`) }
  }
  return (
    <div className="pb-20">
      <div className="page-container pt-6"><Link to="/community" className="inline-flex items-center gap-1.5 text-sm text-cocoa-soft hover:text-cocoa"><ArrowLeft size={15} aria-hidden /> Community</Link></div>
      <header className="page-container mt-4">
        <div className="flex flex-col items-center gap-6 rounded-4xl bg-paper p-6 text-center shadow-soft sm:flex-row sm:p-8 sm:text-left">
          <Avatar name={person.name} tone={person.tone} size="xl" />
          <div className="min-w-0 flex-1">
            <h1 className="text-3xl text-cocoa sm:text-4xl">{person.name}</h1>
            <p className="text-cocoa-soft">@{person.username}</p>
            <p className="mt-3 flex flex-wrap justify-center gap-x-5 gap-y-1 text-sm text-cocoa-soft sm:justify-start">
              <span className="inline-flex items-center gap-1.5"><MapPin size={14} aria-hidden /> {person.place}</span>
              <span className="inline-flex items-center gap-1.5"><Languages size={14} aria-hidden /> {person.languages.join(' · ')}</span>
            </p>
            {person.bio && <p className="mt-3 max-w-xl text-pretty text-cocoa">{person.bio}</p>}
            {person.likes?.length > 0 && <ul className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start" aria-label="Interests">{person.likes.map((l) => <li key={l}><Badge tone="lavender">{l}</Badge></li>)}</ul>}
          </div>
          <Button icon={following ? Check : UserPlus} variant={following ? 'outline' : 'primary'} aria-pressed={following} onClick={toggle}>{following ? 'Following' : 'Follow'}</Button>
        </div>
        <p className="mt-2 text-xs text-cocoa-soft">Sample member for the demo.</p>
      </header>
      <section aria-labelledby="m-reviews" className="page-container mt-12">
        <SectionHeading eyebrow="Journal" title={<span id="m-reviews">Reviews by {person.name.split(' ')[0]}</span>} subtitle="Public reviews, in the language they were written." />
        {reviews.length ? <Scrapbook className="mt-6">{reviews.map((r) => <JournalCard key={r.id} entry={r} onOpen={(e, o) => openReview(e, { ...o, readOnly: true })} />)}</Scrapbook>
          : <EmptyState className="mt-6" icon={UserRound} tone="lavender" title="No public reviews yet" description={`${person.name.split(' ')[0]} hasn’t published a review yet.`} />}
      </section>
    </div>
  )
}
