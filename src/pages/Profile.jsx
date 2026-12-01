import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowRight, BookOpen, Tv, Heart, Folder, Plus, PenLine, NotebookPen } from 'lucide-react'
import ProfileCard from '../components/cards/ProfileCard'
import CollectionCard from '../components/cards/CollectionCard'
import LibraryItemCard from '../components/library/LibraryItemCard'
import CollectionFormDialog from '../components/library/CollectionFormDialog'
import EditProfileDialog from '../components/profile/EditProfileDialog'
import JoinedClubs from '../components/profile/JoinedClubs'
import JournalCard from '../components/journal/JournalCard'
import Scrapbook from '../components/journal/Scrapbook'
import { StatTiles, GoalCard, LanguageBreakdown, useLibraryStats } from '../components/profile/ProfileStats'
import SectionHeading from '../components/ui/SectionHeading'
import Tabs from '../components/ui/Tabs'
import EmptyState from '../components/ui/EmptyState'
import Button from '../components/ui/Button'
import { useUserData } from '../context/UserDataContext'
import { useEvents } from '../context/useEvents'
import EventCard from '../components/cards/EventCard'
import { useToast } from '../context/ToastContext'
import { useDialogs } from '../context/DialogsContext'
import { SORTERS, reviewGroup } from '../utils/journal'
import { STATUS_ORDER, kindOf } from '../utils/library'

const TABS = [
  { id: 'collections', label: 'Collections' },
  { id: 'reading', label: 'Reading list' },
  { id: 'watch', label: 'Watchlist' },
  { id: 'fav', label: 'Favourites' },
  { id: 'events', label: 'Events' },
  { id: 'journal', label: 'All journal entries' },
  { id: 'book-reviews', label: 'Book reviews' },
  { id: 'movie-reviews', label: 'Movie reviews' },
  { id: 'screen-reviews', label: 'Drama & series reviews' },
]
const PREVIEW_LIMIT = 10

/**
 * The user's personal space: header, stats, communities and — in tabs — collections,
 * reading list, watchlist and favourites. "Preview public view" shows what visitors see
 * (only public collections, no editing controls).
 */
export default function Profile() {
  const { profile, entries, collections, journal, settings, actions } = useUserData()
  const { saved: savedEvents, goingTo } = useEvents()
  const { openReview, openEditor } = useDialogs()
  const toast = useToast()
  const [params, setParams] = useSearchParams()
  const tab = TABS.some((t) => t.id === params.get('tab')) ? params.get('tab') : 'collections'
  const [editing, setEditing] = useState(false)
  const [creating, setCreating] = useState(false)
  const [publicView, setPublicView] = useState(params.get('view') === 'public')
  const priv = settings.privacy

  const stats = useLibraryStats(entries, collections)

  // In the "public view" preview, honour the privacy settings (Settings → Privacy).
  const hideLib = publicView && !priv.showLibrary
  const hideJournal = publicView && !priv.showJournal
  const visibleCollections = publicView ? collections.filter((c) => c.visibility === 'public') : collections
  const byPriority = (a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status] || b.updatedAt - a.updatedAt
  const lists = useMemo(
    () => ({
      reading: hideLib ? [] : entries.filter((e) => kindOf(e.item) === 'reading').sort(byPriority),
      watch: hideLib ? [] : entries.filter((e) => kindOf(e.item) === 'watching').sort(byPriority),
      fav: hideLib ? [] : entries.filter((e) => e.favourite).sort((a, b) => b.updatedAt - a.updatedAt),
    }),
    [entries, hideLib],
  )

  // Journal: visitors (and the type tabs) only ever see published reviews.
  const reviews = useMemo(() => {
    const published = hideJournal ? [] : journal.filter((e) => e.status === 'public').sort(SORTERS.recent)
    return {
      all: publicView ? published : [...journal].sort(SORTERS.recent),
      book: published.filter((e) => reviewGroup(e.type) === 'book'),
      movie: published.filter((e) => reviewGroup(e.type) === 'movie'),
      screen: published.filter((e) => reviewGroup(e.type) === 'screen'),
    }
  }, [journal, publicView, hideJournal])

  const saveProfile = (patch) => {
    actions.updateProfile(patch)
    setEditing(false)
    toast('Profile updated')
  }

  const grid = (list, kind, emptyIcon, emptyTitle, emptyText) =>
    list.length ? (
      <>
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-5">
          {list.slice(0, PREVIEW_LIMIT).map((e) => (
            <LibraryItemCard key={e.itemId} entry={e} readOnly />
          ))}
        </div>
        {!publicView && (
          <div className="mt-8 text-center">
            <Button to={kind ? `/library?kind=${kind}` : '/library'} variant="soft" iconRight={ArrowRight}>
              {list.length > PREVIEW_LIMIT ? `See all ${list.length} in My Library` : 'Manage in My Library'}
            </Button>
          </div>
        )}
      </>
    ) : (
      <EmptyState
        icon={emptyIcon}
        tone="lavender"
        title={emptyTitle}
        description={emptyText}
        action={!publicView && <Button to="/discover" variant="soft">Browse Discover</Button>}
      />
    )

  const reviewPanel = (list, { showStatus, note, type, emptyTitle, emptyText }) => (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-cocoa-soft">{note}</p>
        {!publicView && (
          <div className="flex gap-2">
            <Button to="/journal" variant="outline" size="sm" icon={NotebookPen}>My Journal</Button>
            <Button size="sm" icon={PenLine} onClick={() => openEditor({ type })}>Create review</Button>
          </div>
        )}
      </div>
      {list.length ? (
        <Scrapbook>
          {list.map((e) => (
            <JournalCard key={e.id} entry={e} owner={showStatus && !publicView} onOpen={(en, o) => openReview(en.id, { ...o, readOnly: publicView })} />
          ))}
        </Scrapbook>
      ) : (
        <EmptyState
          icon={PenLine}
          tone="butter"
          title={emptyTitle}
          description={emptyText}
          action={!publicView && <Button icon={PenLine} onClick={() => openEditor({ type })}>Create review</Button>}
        />
      )}
    </>
  )

  const tabsWithCounts = TABS.map((t) => {
    const n = { collections: visibleCollections.length, reading: lists.reading.length, watch: lists.watch.length, fav: lists.fav.length, journal: reviews.all.length, 'book-reviews': reviews.book.length, 'movie-reviews': reviews.movie.length, 'screen-reviews': reviews.screen.length, events: goingTo.length + savedEvents.filter((e) => !e.going).length }[t.id]
    return { ...t, label: `${t.label} · ${n}` }
  })

  return (
    <div className="page-container space-y-12 pt-8 sm:space-y-14 sm:pt-12">
      <ProfileCard
        profile={profile}
        publicView={publicView}
        onEdit={() => setEditing(true)}
        onTogglePublic={() => setPublicView((v) => !v)}
      />

      <section aria-label="Your reading and watching in numbers" className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <StatTiles stats={stats} />
        <div className="grid gap-5">
          <GoalCard goal={profile.goal} done={stats.booksRead} />
          <LanguageBreakdown stats={stats} />
        </div>
      </section>

      {!(publicView && !priv.showClubs) && (
        <section>
          <SectionHeading eyebrow="Community" title="Clubs I’ve joined" />
          <div className="mt-6">
            <JoinedClubs clubIds={profile.clubIds} />
          </div>
        </section>
      )}

      <section>
        <Tabs
          tabs={tabsWithCounts}
          value={tab}
          onChange={(id) => setParams(id === 'collections' ? {} : { tab: id }, { replace: true })}
          className="max-w-full sm:inline-flex"
        />
        <div className="mt-8" role="tabpanel">
          {tab === 'collections' && (
            <>
              <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <p className="text-sm text-cocoa-soft">
                  {publicView ? 'What visitors see: public collections only.' : `${collections.length} collections · private ones show a lock.`}
                </p>
                {!publicView && (
                  <div className="flex gap-2">
                    <Button to="/collections" variant="outline" size="sm">Manage</Button>
                    <Button size="sm" icon={Plus} onClick={() => setCreating(true)}>New collection</Button>
                  </div>
                )}
              </div>
              {visibleCollections.length ? (
                <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-5">
                  {visibleCollections.map((c) => (
                    <CollectionCard key={c.id} collection={c} />
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={Folder}
                  tone="butter"
                  title={publicView ? 'No public collections yet' : 'Start your first collection'}
                  description="Group titles into boards like “Comfort Movies” or “Books That Changed My Life”."
                  action={!publicView && <Button onClick={() => setCreating(true)} icon={Plus}>New collection</Button>}
                />
              )}
            </>
          )}
          {tab === 'reading' && grid(lists.reading, 'reading', BookOpen, 'Your reading list is empty', 'Save books from Discover and they’ll appear here.')}
          {tab === 'watch' && grid(lists.watch, 'watching', Tv, 'Your watchlist is empty', 'Save films, series and dramas from Discover.')}
          {tab === 'journal' && reviewPanel(reviews.all, {
            showStatus: true,
            note: publicView ? 'What visitors see: published reviews only.' : 'Everything in your journal. Only published entries are visible to visitors.',
            type: 'book',
            emptyTitle: publicView ? 'No published reviews yet' : 'Your journal is empty',
            emptyText: 'Reviews you publish from My Journal appear here.',
          })}
          {tab === 'book-reviews' && reviewPanel(reviews.book, { note: 'Published book reviews.', type: 'book', emptyTitle: 'No published book reviews', emptyText: 'Review a book you’ve finished and publish it to share it here.' })}
          {tab === 'movie-reviews' && reviewPanel(reviews.movie, { note: 'Published movie reviews.', type: 'movie', emptyTitle: 'No published movie reviews', emptyText: 'Review a film you’ve watched and publish it to share it here.' })}
          {tab === 'screen-reviews' && reviewPanel(reviews.screen, { note: 'Published reviews of dramas, series and anime.', type: 'drama', emptyTitle: 'No published drama or series reviews', emptyText: 'Review a drama, series or anime and publish it to share it here.' })}
          {tab === 'events' && (
            <div className="space-y-10">
              {publicView ? <EmptyState icon={Folder} tone="lavender" title="Events are private" description="Your RSVPs and saved events are only visible to you." /> : (
                <>
                  <EventGroup title="Upcoming — you’re going" list={[...goingTo].sort((a, b) => a.start - b.start)} empty="No RSVPs yet." />
                  <EventGroup title="Saved events" list={savedEvents.filter((e) => !e.going)} empty="No saved events yet." />
                  <Button to="/events" variant="soft" iconRight={ArrowRight}>Find events near me</Button>
                </>
              )}
            </div>
          )}
          {tab === 'fav' && grid(lists.fav, null, Heart, 'No favourites yet', 'Tap the heart on anything in your library to pin it here.')}
        </div>
      </section>

      <p className="text-center text-sm text-cocoa-soft">
        Looking for everything in one place? <Link to="/library" className="font-medium text-cocoa underline underline-offset-4">Open My Library</Link>
      </p>

      {editing && (
        <EditProfileDialog
          profile={profile}
          onClose={() => setEditing(false)}
          onSave={saveProfile}
          onResetDemo={() => {
            actions.resetDemoData()
            setEditing(false)
            toast('Demo data restored')
          }}
        />
      )}
      {creating && (
        <CollectionFormDialog
          open
          onClose={() => setCreating(false)}
          onSubmit={(v) => {
            actions.createCollection(v)
            setCreating(false)
            toast(`Created “${v.name}”`)
          }}
        />
      )}
    </div>
  )
}

function EventGroup({ title, list, empty }) {
  return (
    <section aria-label={title}>
      <h3 className="mb-4 font-display text-xl text-cocoa">{title}</h3>
      {list.length ? <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-2">{list.map((e) => <EventCard key={e.id} event={e} />)}</div> : <p className="text-sm text-cocoa-soft">{empty}</p>}
    </section>
  )
}
