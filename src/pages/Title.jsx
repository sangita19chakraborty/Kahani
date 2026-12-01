import { useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Bookmark, BookmarkCheck, Globe, MapPin, PenLine, SlidersHorizontal, Tag } from 'lucide-react'
import Button from '../components/ui/Button'
import { Badge } from '../components/ui/Chip'
import CoverArt from '../components/ui/CoverArt'
import Rating from '../components/ui/Rating'
import EmptyState from '../components/ui/EmptyState'
import SectionHeading from '../components/ui/SectionHeading'
import MediaCard from '../components/cards/MediaCard'
import ClubCard from '../components/cards/ClubCard'
import JournalCard from '../components/journal/JournalCard'
import Scrapbook from '../components/journal/Scrapbook'
import { useUserData } from '../context/UserDataContext'
import { useDialogs } from '../context/DialogsContext'
import { useCommunity } from '../context/useCommunity'
import { buildCommunityReviews } from '../data/communityReviews'
import { CATALOG_BY_ID, categoryLabel, filterCatalog } from '../utils/catalog'
import { kindOf, statusLabel, STATUS_META } from '../utils/library'
import { slugify } from '../utils/slug'

/**
 * A title's own page (book, film, series, drama): where search results, cards and library
 * items land. Shows your library status, public reviews (yours + the community's), clubs that
 * suit it, and more like it.
 */
export default function Title() {
  const { id } = useParams()
  const item = CATALOG_BY_ID[id]
  const { getEntry, journal } = useUserData()
  const { openSave, openProgress, openReview } = useDialogs()
  const { clubs } = useCommunity()

  const reviews = useMemo(() => {
    if (!item) return []
    const mine = journal.filter((e) => e.content.itemId === id && e.status === 'public')
    const others = buildCommunityReviews().filter((r) => r.content.itemId === id)
    return [...mine, ...others]
  }, [item, id, journal])
  const related = useMemo(() => (item ? filterCatalog({ language: item.language, category: item.category, sort: 'popular' }).filter((i) => i.id !== id).slice(0, 6) : []), [item, id])
  const suited = useMemo(() => (item ? clubs.filter((c) => !c.private && (c.focus?.language === item.language || c.focus?.country === item.country || c.language === item.language)).sort((a, b) => b.memberCount - a.memberCount).slice(0, 3) : []), [item, clubs])

  if (!item) return <div className="page-container py-20"><EmptyState icon={Tag} tone="peach" title="We couldn’t find that title" description="The link may be old." action={<Button to="/discover">Browse Discover</Button>} /></div>

  const entry = getEntry(id)
  const kind = kindOf(item)
  const meta = entry ? STATUS_META[entry.status] : null

  return (
    <div className="pb-20">
      <div className="page-container pt-6"><Link to="/discover" className="inline-flex items-center gap-1.5 text-sm text-cocoa-soft hover:text-cocoa"><ArrowLeft size={15} aria-hidden /> Discover</Link></div>
      <div className="page-container mt-4 grid gap-8 md:grid-cols-[15rem_minmax(0,1fr)]">
        <div className="mx-auto w-full max-w-[15rem] md:mx-0">
          <CoverArt kind={item.category === 'book' ? 'book' : 'poster'} title={item.title} creator={item.creator} tone={item.tone} motif={item.motif} language={item.language} image={item.image} label={categoryLabel(item.category)} className="shadow-lift" />
        </div>
        <header className="min-w-0">
          <div className="flex flex-wrap gap-2">
            <Badge tone="sage">{categoryLabel(item.category)}</Badge>
            <Badge tone="lavender" icon={Globe}>{item.language}</Badge>
            <Badge tone="peach" icon={MapPin}>{item.country}</Badge>
            <Badge tone="butter">{item.genre}</Badge>
          </div>
          <h1 className="mt-4 text-balance text-4xl leading-tight text-cocoa sm:text-5xl">{item.title}</h1>
          <p className="mt-2 text-cocoa-soft">{item.creator ? `${item.creator} · ` : ''}{item.year}</p>
          {item.rating != null && <div className="mt-3 flex items-center gap-2 text-sm text-cocoa-soft"><Rating value={item.rating} /> <span>community rating</span></div>}
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <Button icon={entry ? BookmarkCheck : Bookmark} variant={entry ? 'soft' : 'primary'} onClick={() => openSave(item)}>{entry ? `In your library · ${statusLabel(entry.status, kind)}` : 'Save to library'}</Button>
            {entry && <Button icon={SlidersHorizontal} variant="outline" onClick={() => openProgress(item)}>Update progress</Button>}
            <Button icon={PenLine} variant="outline" to={`/journal?new=1&item=${encodeURIComponent(item.id)}`}>Write a review</Button>
            <Button variant="ghost" to={`/${item.language ? 'language' : 'country'}/${slugify(item.language ?? item.country)}`}>More in {item.language}</Button>
          </div>
          {meta && <p className="mt-3 text-sm text-cocoa-soft">Added to your {kind === 'reading' ? 'reading list' : 'watchlist'} as “{statusLabel(entry.status, kind)}”.</p>}
        </header>
      </div>

      <section aria-labelledby="t-reviews" className="page-container mt-14">
        <SectionHeading eyebrow="Reviews" title={<span id="t-reviews">What readers wrote</span>} subtitle="Public journal reviews, each in its writer’s own language. (Sample reviews.)" />
        {reviews.length ? (
          <Scrapbook className="mt-6">{reviews.map((r) => <JournalCard key={r.id} entry={r} onOpen={(e, o) => openReview(e.id && journal.some((j) => j.id === e.id) ? e.id : e, o)} />)}</Scrapbook>
        ) : (
          <EmptyState className="mt-6" icon={PenLine} tone="lavender" title="No public reviews yet" description="Be the first — write a review and publish it to your profile." action={<Button to={`/journal?new=1&item=${encodeURIComponent(item.id)}`}>Write a review</Button>} />
        )}
      </section>

      {suited.length > 0 && (
        <section aria-labelledby="t-clubs" className="page-container mt-14">
          <SectionHeading eyebrow="Community" title={<span id="t-clubs">Clubs that talk about {item.language} stories</span>} />
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{suited.map((c) => <ClubCard key={c.id} club={c} />)}</div>
        </section>
      )}
      {related.length > 0 && (
        <section aria-labelledby="t-more" className="page-container mt-14">
          <SectionHeading eyebrow="More like this" title={<span id="t-more">More {item.language} {categoryLabel(item.category).toLowerCase()}s</span>} />
          <div className="mt-6 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-6">{related.map((i) => <MediaCard key={i.id} item={i} />)}</div>
        </section>
      )}
    </div>
  )
}
