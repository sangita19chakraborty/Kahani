import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, CalendarHeart, Crown, Globe, Languages, Lock, MapPin, MessageCircle, Sparkles, Trash2, Trophy, Users } from 'lucide-react'
import { Avatar } from '../components/cards/ProfileCard'
import MediaCard from '../components/cards/MediaCard'
import ClubCard from '../components/cards/ClubCard'
import Button from '../components/ui/Button'
import Chip, { Badge } from '../components/ui/Chip'
import EmptyState from '../components/ui/EmptyState'
import ClubCover from '../components/community/ClubCover'
import JoinButton from '../components/community/JoinButton'
import PostCard from '../components/community/PostCard'
import PostComposer from '../components/community/PostComposer'
import ActivityCard from '../components/community/ActivityCard'
import ChallengeCard from '../components/community/ChallengeCard'
import { useCommunity } from '../context/useCommunity'
import { useToast } from '../context/ToastContext'
import { CLUB_KINDS } from '../data/clubs'
import { clubPicks } from '../utils/community'

const KIND = Object.fromEntries(CLUB_KINDS.map((k) => [k.id, k.singular]))
const FILTERS = [
  { id: 'all', label: 'Everything' },
  { id: 'discussion', label: 'Discussions' },
  { id: 'recommendation', label: 'Recommendations' },
  { id: 'poll', label: 'Polls' },
  { id: 'journal', label: 'Journal entries' },
]

export default function Club() {
  const { id } = useParams()
  const { hash } = useLocation()
  const { clubById, clubs, posts, activities, challenges, actions } = useCommunity()
  const toast = useToast()
  const navigate = useNavigate()
  const [filter, setFilter] = useState('all')
  const [confirming, setConfirming] = useState(false)
  const club = clubById[id]

  const clubPosts = useMemo(() => posts.filter((p) => p.clubId === id), [posts, id])
  const visible = filter === 'all' ? clubPosts : clubPosts.filter((p) => p.type === filter)
  const picks = useMemo(() => (club ? clubPicks(club, 4) : []), [club])
  const related = useMemo(
    () => clubs.filter((c) => c.id !== id && !c.private && (c.language === club?.language || c.country === club?.country || c.kind === club?.kind))
      .sort((a, b) => Number(b.language === club?.language) - Number(a.language === club?.language) || b.memberCount - a.memberCount).slice(0, 3),
    [clubs, club, id],
  )

  useEffect(() => { window.scrollTo(0, 0); setFilter('all'); setConfirming(false) }, [id])
  useEffect(() => {
    if (!hash || !club) return
    const el = document.getElementById(hash.slice(1))
    if (!el) return
    el.scrollIntoView({ block: 'center' })
    el.classList.add('ring-2', 'ring-blush-deep')
    const t = setTimeout(() => el.classList.remove('ring-2', 'ring-blush-deep'), 2500)
    return () => clearTimeout(t)
  }, [hash, club, clubPosts.length])

  if (!club) {
    return (
      <div className="page-container py-20">
        <EmptyState icon={Users} tone="peach" title="We couldn’t find that club" description="It may have been closed, or the link is old."
          action={<Button to="/community">Back to Community</Button>} />
      </div>
    )
  }

  const member = club.joined || club.mine
  const locked = club.private && !member
  const clubActivities = activities.filter((a) => a.clubId === id)
  const clubChallenges = challenges.filter((c) => c.clubId === id)

  return (
    <div className="pb-20">
      <div className="page-container pt-6">
        <Link to="/community" className="inline-flex items-center gap-1.5 text-sm text-cocoa-soft hover:text-cocoa"><ArrowLeft size={15} aria-hidden /> All clubs</Link>
      </div>

      <header className="page-container mt-4">
        <div className="overflow-hidden rounded-4xl bg-paper shadow-soft">
          <ClubCover club={club} ratio="aspect-[16/6] min-h-40" glyphSize="text-8xl" />
          <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-[1fr_auto] lg:items-start">
            <div className="min-w-0">
              <div className="flex flex-wrap gap-2">
                <Badge tone="blush">{KIND[club.kind]}</Badge>
                <Badge tone="lavender" icon={Languages}>{club.language}</Badge>
                <Badge tone="sage" icon={MapPin}>{club.country}</Badge>
                {club.private ? <Badge tone="peach" icon={Lock}>Private</Badge> : <Badge tone="butter" icon={Globe}>Public</Badge>}
                {club.mine && <Badge tone="butter" icon={Crown}>Your club</Badge>}
              </div>
              <h1 className="mt-4 text-balance text-4xl leading-tight text-cocoa sm:text-5xl">{club.name}</h1>
              <p className="mt-3 max-w-2xl text-pretty text-[17px] leading-relaxed text-cocoa-soft">{club.description}</p>
              <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-cocoa-soft">
                <span className="inline-flex items-center gap-1.5"><Users size={16} aria-hidden /> <strong className="text-cocoa">{club.memberCount.toLocaleString()}</strong> members</span>
                {club.hostMembers.length > 0 && (
                  <span className="inline-flex items-center gap-2">
                    <span className="flex -space-x-2">{club.hostMembers.map((h) => <Avatar key={h.id} name={h.name} tone={h.tone} image={h.avatar} size="sm" className="!h-7 !w-7 !border-2 text-xs" />)}</span>
                    Hosted by {club.hostMembers.map((h) => h.you ? 'you' : h.name).join(' & ')}
                  </span>
                )}
              </div>
            </div>
            <div className="flex flex-col items-stretch gap-2 lg:w-48">
              {club.mine ? (
                confirming ? (
                  <div className="rounded-2xl bg-blush/40 p-3 text-sm text-cocoa">
                    <p>Delete this club and its posts for good?</p>
                    <div className="mt-2 flex gap-2">
                      <Button size="sm" variant="ghost" onClick={() => setConfirming(false)} data-autofocus>Keep it</Button>
                      <Button size="sm" onClick={() => { actions('deleteClub', { id }); toast('Club deleted'); navigate('/community') }}>Yes, delete</Button>
                    </div>
                  </div>
                ) : (
                  <Button variant="outline" icon={Trash2} onClick={() => setConfirming(true)}>Delete club</Button>
                )
              ) : (
                <JoinButton club={club} variant="page" />
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="page-container mt-10 grid gap-10 lg:grid-cols-[1fr_21rem]">
        <main className="min-w-0 space-y-6">
          {locked ? (
            <EmptyState icon={Lock} tone="lavender" title="This room is members-only"
              description={club.requested ? 'Your request is pending — the hosts will let you in soon. (In this demo, requests stay pending.)' : 'Request to join and the hosts can let you in. Until then you can read what the club is about.'}
              action={<JoinButton club={club} variant="page" />} />
          ) : (
            <>
              {member ? (
                <PostComposer club={club} />
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-lavender/50 p-5">
                  <p className="text-sm text-cocoa"><MessageCircle size={16} className="mr-2 inline" aria-hidden />Join the club to post, comment and vote.</p>
                  <JoinButton club={club} variant="page" />
                </div>
              )}
              <div role="group" aria-label="Filter posts" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
                {FILTERS.map((f) => <Chip key={f.id} active={filter === f.id} aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>{f.label}</Chip>)}
              </div>
              {visible.length ? (
                <div className="space-y-5">{visible.map((p) => <PostCard key={p.id} post={p} showClub={false} />)}</div>
              ) : (
                <EmptyState icon={MessageCircle} tone="blush" title={clubPosts.length ? 'Nothing of that kind yet' : 'It’s quiet in here'}
                  description={member ? 'Start the first conversation — say hello in your own language.' : 'Join to start the first conversation.'} />
              )}
            </>
          )}
        </main>

        <aside className="space-y-10">
          <section aria-labelledby="club-activities">
            <h2 id="club-activities" className="mb-4 flex items-center gap-2 text-xl text-cocoa"><CalendarHeart size={18} aria-hidden /> Upcoming activities</h2>
            {clubActivities.length ? <div className="space-y-3">{clubActivities.map((a) => <ActivityCard key={a.id} activity={a} showClub={false} />)}</div>
              : <p className="text-sm text-cocoa-soft">Nothing scheduled yet.</p>}
          </section>
          {clubChallenges.length > 0 && (
            <section aria-labelledby="club-challenges">
              <h2 id="club-challenges" className="mb-4 flex items-center gap-2 text-xl text-cocoa"><Trophy size={18} aria-hidden /> Challenges</h2>
              <div className="space-y-3">{clubChallenges.map((c) => <ChallengeCard key={c.id} challenge={c} showClub={false} />)}</div>
            </section>
          )}
          {picks.length > 0 && !locked && (
            <section aria-labelledby="club-picks">
              <h2 id="club-picks" className="mb-4 flex items-center gap-2 text-xl text-cocoa"><Sparkles size={18} aria-hidden /> Club recommendations</h2>
              <div className="grid grid-cols-2 gap-3">{picks.map((it) => <MediaCard key={it.id} item={it} />)}</div>
            </section>
          )}
          {related.length > 0 && (
            <section aria-labelledby="club-related">
              <h2 id="club-related" className="mb-4 text-xl text-cocoa">You might also like</h2>
              <div className="space-y-4">{related.map((c) => <ClubCard key={c.id} club={c} />)}</div>
            </section>
          )}
        </aside>
      </div>
    </div>
  )
}
