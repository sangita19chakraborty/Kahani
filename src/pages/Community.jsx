import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Compass, Plus, Search, Users } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import SectionHeading from '../components/ui/SectionHeading'
import Button from '../components/ui/Button'
import Tabs from '../components/ui/Tabs'
import Select from '../components/ui/Select'
import EmptyState from '../components/ui/EmptyState'
import { Avatar } from '../components/cards/ProfileCard'
import ClubCard from '../components/cards/ClubCard'
import ClubCover from '../components/community/ClubCover'
import ActivityCard from '../components/community/ActivityCard'
import ChallengeCard from '../components/community/ChallengeCard'
import PostCard from '../components/community/PostCard'
import CreateClubDialog from '../components/community/CreateClubDialog'
import { useCommunity } from '../context/useCommunity'
import { useUserData } from '../context/UserDataContext'
import { CLUB_KINDS } from '../data/clubs'
import { fold } from '../utils/catalog'
import { recommendClubs, timeAgo } from '../utils/community'
import { TONES } from '../utils/tones'
import { cn } from '../utils/cn'

const HELLOS = ['안녕하세요', 'こんにちは', '你好', 'নমস্কার', 'नमस्ते', 'สวัสดี', 'Merhaba', 'Hello', 'Hola', 'Bonjour']
const KIND_TABS = [{ id: 'all', label: 'All clubs' }, ...CLUB_KINDS.map((k) => ({ id: k.id, label: k.label })), { id: 'mine', label: 'My clubs' }]

export default function Community() {
  const { clubs, trending, activities, challenges, activeMembers } = useCommunity()
  const { profile } = useUserData()
  const [creating, setCreating] = useState(false)
  const [params] = useSearchParams()
  const [tab, setTab] = useState(params.get('show') === 'mine' ? 'mine' : 'all')
  const [q, setQ] = useState('')
  const [lang, setLang] = useState('all')

  // /community?show=mine (burger menu → Joined Clubs) jumps straight to the browser, filtered to your clubs.
  useEffect(() => {
    if (params.get('show') !== 'mine') return
    setTab('mine')
    const t = setTimeout(() => document.getElementById('browse-clubs')?.scrollIntoView({ block: 'start' }), 120)
    return () => clearTimeout(t)
  }, [params])

  const mine = clubs.filter((c) => c.joined || c.mine)
  const publicClubs = clubs.filter((c) => !c.private)
  const popular = [...publicClubs].sort((a, b) => b.memberCount - a.memberCount).slice(0, 6)
  const recommended = useMemo(() => recommendClubs(clubs, profile, 3), [clubs, profile])
  const languages = useMemo(() => [...new Set(clubs.map((c) => c.language))].sort(), [clubs])
  const upcoming = activities.slice(0, 4)
  const hot = trending.slice(0, 3)
  const activePeople = activeMembers.slice(0, 8)
  const clubChallenges = challenges.slice(0, 3)

  const shown = useMemo(() => {
    const needle = fold(q.trim())
    return clubs.filter((c) => {
      if (tab === 'mine') return c.joined || c.mine
      if (tab !== 'all' && c.kind !== tab) return false
      if (lang !== 'all' && c.language !== lang) return false
      return !needle || fold(`${c.name} ${c.description} ${c.language} ${c.country}`).includes(needle)
    })
  }, [clubs, tab, q, lang])

  const newClub = <Button icon={Plus} onClick={() => setCreating(true)}>Create a club</Button>

  return (
    <>
      <PageHeader
        tone="blush"
        eyebrow="Community"
        title="Read, watch and talk — together"
        subtitle="Clubs for every language, culture and mood. Post in your own language, read everyone else’s in yours."
        action={newClub}
      >
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <ul aria-hidden className="flex flex-wrap gap-2">
            {HELLOS.map((h, i) => (
              <li key={h} className={cn('rounded-full px-4 py-1.5 font-display text-lg text-cocoa', TONES[['paper', 'lavender', 'sage', 'peach', 'butter'][i % 5]]?.bg ?? 'bg-paper')}>{h}</li>
            ))}
          </ul>
          <p className="text-sm text-cocoa-soft"><strong className="text-cocoa">{clubs.length}</strong> clubs · <strong className="text-cocoa">{new Set(clubs.map((c) => c.language)).size}</strong> languages · <strong className="text-cocoa">{mine.length}</strong> joined by you</p>
        </div>
      </PageHeader>

      <div className="page-container space-y-16 pt-12">
        {mine.length > 0 && (
          <section aria-labelledby="your-clubs">
            <SectionHeading eyebrow="Home base" title={<span id="your-clubs">Your clubs</span>} />
            <ul className="no-scrollbar -mx-4 mt-6 flex gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
              {mine.map((c) => (
                <li key={c.id} className="w-56 shrink-0">
                  <Link to={`/community/${c.id}`} className="block overflow-hidden rounded-3xl bg-paper shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-lift">
                    <ClubCover club={c} ratio="aspect-[16/8]" glyphSize="text-5xl" />
                    <span className="block p-4">
                      <span className="line-clamp-2 font-display text-lg leading-tight text-cocoa">{c.name}</span>
                      <span className="mt-1 block text-xs text-cocoa-soft">{c.language} · {c.memberCount.toLocaleString()} members</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section aria-labelledby="popular-clubs">
          <SectionHeading eyebrow="Popular" title={<span id="popular-clubs">Where everyone’s gathering</span>} />
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {popular.map((c) => <ClubCard key={c.id} club={c} />)}
          </div>
        </section>

        {recommended.length > 0 && (
          <section aria-labelledby="rec-clubs">
            <SectionHeading eyebrow="For you" title={<span id="rec-clubs">Clubs you might love</span>} subtitle="Based on the languages, countries and genres in your profile." />
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {recommended.map((r) => <ClubCard key={r.club.id} club={r.club} reason={r.reason} />)}
            </div>
          </section>
        )}

        <div className="grid gap-12 lg:grid-cols-[1fr_22rem]">
          <section aria-labelledby="trending" className="min-w-0">
            <SectionHeading eyebrow="Trending" title={<span id="trending">Discussions people are in</span>} />
            <div className="mt-6 space-y-5">
              {hot.map((p) => <PostCard key={p.id} post={p} showClub />)}
            </div>
          </section>
          <aside className="min-w-0 space-y-12">
            <section aria-labelledby="upcoming">
              <SectionHeading eyebrow="Coming up" title={<span id="upcoming">Club activities</span>} />
              <div className="mt-6 space-y-3">
                {upcoming.length ? upcoming.map((a) => <ActivityCard key={a.id} activity={a} />) : <p className="text-sm text-cocoa-soft">Nothing scheduled — host one in your club!</p>}
              </div>
            </section>
            <section aria-labelledby="active-people">
              <SectionHeading eyebrow="Lately" title={<span id="active-people">Recently active</span>} />
              <ul className="mt-6 space-y-3">
                {activePeople.map(({ member, ts, verb, club }) => (
                  <li key={member.id} className="flex items-center gap-3">
                    <Avatar name={member.name} tone={member.tone} size="md" />
                    <p className="min-w-0 text-sm text-cocoa-soft">
                      <span className="block truncate font-medium text-cocoa">{member.name} <span className="font-normal text-cocoa-soft">· {member.place}</span></span>
                      <span className="block truncate">{verb} <Link to={`/community/${club.id}`} className="underline-offset-2 hover:underline">{club.name}</Link> · {timeAgo(ts)}</span>
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          </aside>
        </div>

        {clubChallenges.length > 0 && (
          <section aria-labelledby="challenges">
            <SectionHeading eyebrow="Together" title={<span id="challenges">Reading &amp; watching challenges</span>} subtitle="Join one, log your progress, cheer each other on." />
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {clubChallenges.map((ch) => <ChallengeCard key={ch.id} challenge={ch} />)}
            </div>
          </section>
        )}

        <section aria-labelledby="browse" id="browse-clubs" className="scroll-mt-28">
          <SectionHeading eyebrow="Browse" title={<span id="browse">Every club</span>} />
          <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center">
            <Tabs tabs={KIND_TABS} value={tab} onChange={setTab} className="lg:shrink-0" />
            <div className="relative min-w-0 flex-1">
              <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-cocoa-soft" aria-hidden />
              <input type="search" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search clubs" placeholder="Search clubs, languages or countries…"
                className="h-10 w-full rounded-full border border-cocoa-line bg-paper pl-11 pr-4 text-sm text-cocoa placeholder:text-cocoa-soft/70 focus:border-blush-deep focus:outline-none focus:ring-2 focus:ring-blush [&::-webkit-search-cancel-button]:hidden" />
            </div>
            <Select id="club-lang" label="Filter by language" value={lang} onChange={setLang} options={languages} allLabel="Any language" className="lg:w-52" />
          </div>
          <p className="mt-4 text-sm text-cocoa-soft" aria-live="polite">{shown.length} {shown.length === 1 ? 'club' : 'clubs'}</p>
          {shown.length ? (
            <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {shown.map((c) => <ClubCard key={c.id} club={c} />)}
            </div>
          ) : (
            <EmptyState className="mt-4" icon={tab === 'mine' ? Users : Compass} tone="peach"
              title={tab === 'mine' ? 'You haven’t joined a club yet' : 'No clubs match'}
              description={tab === 'mine' ? 'Pick one above, or start your own.' : 'Try another language or a different search — or start the club you’re looking for.'}
              action={newClub} />
          )}
        </section>
      </div>
      {creating && <CreateClubDialog onClose={() => setCreating(false)} />}
    </>
  )
}
