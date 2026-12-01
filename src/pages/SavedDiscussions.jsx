import { Bookmark } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import Button from '../components/ui/Button'
import EmptyState from '../components/ui/EmptyState'
import PostCard from '../components/community/PostCard'
import { useCommunity } from '../context/useCommunity'

/** Discussions you bookmarked with the Save button on a post. */
export default function SavedDiscussions() {
  const { posts, communityState } = useCommunity()
  const ids = communityState.savedPosts ?? []
  const saved = ids.map((id) => posts.find((p) => p.id === id)).filter(Boolean)
  return (
    <>
      <PageHeader tone="lavender" eyebrow="Community" title="Saved discussions" subtitle="Posts you want to come back to — from every club you can see." />
      <div className="page-container max-w-3xl space-y-5 py-10">
        {saved.length ? saved.map((p) => <PostCard key={p.id} post={p} showClub />)
          : <EmptyState icon={Bookmark} tone="lavender" title="Nothing saved yet" description="Press Save on any post and it will be kept here." action={<Button to="/community">Browse the community</Button>} />}
      </div>
    </>
  )
}
