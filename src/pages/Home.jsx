import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen, Play } from 'lucide-react'
import WelcomeSection from '../components/sections/WelcomeSection'
import SearchExplore from '../components/sections/SearchExplore'
import ComfortZone from '../components/sections/ComfortZone'
import MediaShelf from '../components/ui/MediaShelf'
import Shelf from '../components/ui/Shelf'
import SectionHeading from '../components/ui/SectionHeading'
import Button from '../components/ui/Button'
import EmptyState from '../components/ui/EmptyState'
import CountryCard from '../components/cards/CountryCard'
import ProgressCard from '../components/cards/ProgressCard'
import ReviewCard from '../components/cards/ReviewCard'
import RecommendationCard from '../components/cards/RecommendationCard'
import { useUserData } from '../context/UserDataContext'
import { useDialogs } from '../context/DialogsContext'
import { FEATURED_COUNTRIES } from '../data/places'
import { COMMUNITY_REVIEWS, COMMUNITY_RECS } from '../data/activity'
import { forYou, trending, popular, trendingTV, hiddenGems, attach } from '../utils/recommend'
import { kindOf, percentOf, progressDetail } from '../utils/library'

export default function Home() {
  const { profile, entries, interests } = useUserData()
  const { openProgress } = useDialogs()

  const data = useMemo(() => {
    const current = (kind) =>
      entries
        .filter((e) => e.status === 'current' && kindOf(e.item) === kind)
        .sort((a, b) => b.updatedAt - a.updatedAt)
        .slice(0, 3)
    return {
      reading: current('reading'),
      watching: current('watching'),
      // Don't recommend what's already in the library.
      forYou: forYou({ interests }, { exclude: entries.map((e) => e.item.title), limit: 14 }),
      trending: trending(12),
      books: popular(['book'], 12),
      movies: popular(['movie'], 12),
      tv: trendingTV(12),
      gems: hiddenGems(12),
      reviews: attach(COMMUNITY_REVIEWS),
      recs: attach(COMMUNITY_RECS),
    }
  }, [entries, interests])

  const booksDone = entries.filter((e) => e.status === 'completed' && kindOf(e.item) === 'reading').length

  const continueList = (list, emptyIcon, emptyText, browse) =>
    list.length ? (
      <div className="mt-6 space-y-3">
        {list.map((e) => (
          <ProgressCard
            key={e.itemId}
            item={e.item}
            progress={percentOf(e.progress)}
            detail={progressDetail(e)}
            onResume={() => openProgress(e.item)}
          />
        ))}
      </div>
    ) : (
      <EmptyState
        className="mt-6 py-10"
        icon={emptyIcon}
        tone="sage"
        title="Nothing in progress"
        description={emptyText}
        action={<Button to={browse} variant="soft" size="sm">Find something</Button>}
      />
    )

  return (
    <>
      <WelcomeSection name={profile.name} goal={profile.goal} done={booksDone} pick={data.forYou[0]} />

      <div className="page-container space-y-16 pt-12 sm:space-y-20 sm:pt-16">
        <SearchExplore />

        <MediaShelf
          eyebrow="For you"
          title="Picked for your taste"
          subtitle="Based on your favourite countries, languages and genres — and what you’ve been saving."
          items={data.forYou.slice(1)}
          seeAll="/discover"
        />

        {/* Continue — driven by the user's library */}
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-8">
          <section>
            <SectionHeading
              eyebrow="Pick up where you left off"
              title="Continue reading"
              action={<Link to="/library?kind=reading" className="hidden text-sm font-medium text-cocoa-soft hover:text-cocoa sm:inline">My Library →</Link>}
            />
            {continueList(data.reading, BookOpen, 'Start a book from Discover and it will show up here.', '/discover?category=book')}
          </section>
          <section>
            <SectionHeading
              eyebrow="Tonight’s queue"
              title="Continue watching"
              action={<Link to="/library?kind=watching&status=current" className="hidden text-sm font-medium text-cocoa-soft hover:text-cocoa sm:inline">My Library →</Link>}
            />
            {continueList(data.watching, Play, 'Start a film or series from Discover and it will show up here.', '/discover?category=movie')}
          </section>
        </div>

        <MediaShelf
          eyebrow="Trending"
          title="Trending this week"
          subtitle="What everyone is reading and watching right now."
          items={data.trending}
          ranked
          seeAll="/discover?sort=trending"
        />

        <MediaShelf eyebrow="Books" title="Popular books" items={data.books} seeAll="/discover?category=book" />

        <MediaShelf eyebrow="Cinema" title="Popular movies" items={data.movies} seeAll="/discover?category=movie" />

        <MediaShelf
          eyebrow="On screen"
          title="Trending dramas & series"
          subtitle="K, C, J and Thai dramas alongside the world’s best series."
          items={data.tv}
          seeAll="/discover?sort=trending"
        />

        <Shelf
          eyebrow="Countries"
          title="Discover different cultures"
          subtitle="Step into a country’s books, films and dramas."
          action={
            <Link to="/discover" className="hidden items-center gap-1 text-sm font-medium text-cocoa-soft hover:text-cocoa md:inline-flex">
              All countries <ArrowRight size={15} aria-hidden />
            </Link>
          }
        >
          {FEATURED_COUNTRIES.map((c) => (
            <CountryCard key={c.name} country={c} className="w-56 shrink-0 snap-start sm:w-60" />
          ))}
        </Shelf>

        <ComfortZone user={{ interests }} />

        <MediaShelf
          eyebrow="Under the radar"
          title="Hidden gems"
          subtitle="Highly rated, rarely talked about."
          items={data.gems}
          seeAll="/discover?popularity=hidden&rating=4"
        />

        <Shelf
          eyebrow="Community"
          title="Recently reviewed"
          subtitle="Fresh takes from readers and watchers — some translated for you."
        >
          {data.reviews.map((r) => (
            <ReviewCard key={r.title} review={r} item={r.item} className="w-[19rem] shrink-0 snap-start sm:w-80" />
          ))}
        </Shelf>

        <section>
          <SectionHeading
            eyebrow="From the clubs"
            title="Community recommendations"
            action={<Button to="/community" variant="soft" size="sm" iconRight={ArrowRight}>All clubs</Button>}
          />
          <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {data.recs.map((r) => (
              <RecommendationCard key={r.title} rec={r} item={r.item} />
            ))}
          </div>
        </section>
      </div>
    </>
  )
}
