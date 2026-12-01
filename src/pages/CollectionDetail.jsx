import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Folder, Globe, Lock, Pencil, Plus, Trash2, X } from 'lucide-react'
import { CollectionCover, VisibilityBadge } from '../components/cards/CollectionCard'
import MediaCard from '../components/cards/MediaCard'
import CollectionFormDialog from '../components/library/CollectionFormDialog'
import AddContentDialog from '../components/library/AddContentDialog'
import ConfirmDialog from '../components/library/ConfirmDialog'
import EmptyState from '../components/ui/EmptyState'
import Button from '../components/ui/Button'
import { useUserData } from '../context/UserDataContext'
import { useToast } from '../context/ToastContext'
import { CATALOG_BY_ID } from '../utils/catalog'

/** One collection: rename, change visibility, add/remove titles, or delete it. */
export default function CollectionDetail() {
  const { id } = useParams()
  const { collections, actions } = useUserData()
  const toast = useToast()
  const navigate = useNavigate()
  const [editing, setEditing] = useState(false)
  const [adding, setAdding] = useState(false)
  const [confirming, setConfirming] = useState(false)

  const collection = collections.find((c) => c.id === id)

  if (!collection) {
    return (
      <div className="page-container pt-16">
        <EmptyState
          icon={Folder}
          tone="peach"
          title="Collection not found"
          description="It may have been deleted. Head back to your collections."
          action={<Button to="/collections">My Collections</Button>}
        />
      </div>
    )
  }

  const items = collection.itemIds.map((i) => CATALOG_BY_ID[i]).filter(Boolean)
  const isPublic = collection.visibility === 'public'

  const toggleVisibility = () => {
    actions.updateCollection(collection.id, { visibility: isPublic ? 'private' : 'public' })
    toast(isPublic ? 'Collection is now private' : 'Collection is now public — shown on your profile')
  }

  return (
    <div className="page-container pt-8 sm:pt-12">
      <Link to="/collections" className="inline-flex items-center gap-1.5 text-sm font-medium text-cocoa-soft hover:text-cocoa">
        <ArrowLeft size={15} aria-hidden /> My Collections
      </Link>

      <header className="mt-6 grid items-center gap-8 sm:grid-cols-[14rem_1fr]">
        <CollectionCover collection={collection} className="max-w-[14rem] shadow-lift" />
        <div>
          <VisibilityBadge visibility={collection.visibility} />
          <h1 className="mt-1 text-4xl leading-tight text-cocoa sm:text-5xl">{collection.name}</h1>
          {collection.description && <p className="mt-3 max-w-xl text-pretty text-[16px] text-cocoa-soft">{collection.description}</p>}
          <p className="mt-2 text-sm text-cocoa-soft">{items.length} {items.length === 1 ? 'title' : 'titles'}</p>
          <div className="mt-6 flex flex-wrap gap-2">
            <Button icon={Plus} onClick={() => setAdding(true)}>Add content</Button>
            <Button variant="outline" icon={Pencil} onClick={() => setEditing(true)}>Edit</Button>
            <Button variant="outline" icon={isPublic ? Lock : Globe} onClick={toggleVisibility}>
              Make {isPublic ? 'private' : 'public'}
            </Button>
            <Button variant="ghost" icon={Trash2} onClick={() => setConfirming(true)}>Delete</Button>
          </div>
        </div>
      </header>

      <section className="mt-12">
        {items.length ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-5">
            {items.map((item) => (
              <div key={item.id} className="relative">
                <MediaCard item={item} />
                <button
                  type="button"
                  onClick={() => {
                    actions.removeFromCollection(collection.id, item.id)
                    toast(`Removed “${item.title}”`)
                  }}
                  aria-label={`Remove ${item.title} from this collection`}
                  className="absolute left-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full bg-paper/90 text-cocoa-soft shadow-soft backdrop-blur transition-colors hover:bg-blush hover:text-cocoa"
                >
                  <X size={16} aria-hidden />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Folder}
            tone={collection.tone}
            title="This collection is empty"
            description="Add books, films and series — search the whole catalogue."
            action={<Button icon={Plus} onClick={() => setAdding(true)}>Add content</Button>}
          />
        )}
      </section>

      {editing && (
        <CollectionFormDialog
          open
          collection={collection}
          onClose={() => setEditing(false)}
          onSubmit={(v) => {
            actions.updateCollection(collection.id, v)
            setEditing(false)
            toast('Collection updated')
          }}
        />
      )}
      {adding && <AddContentDialog collection={collection} onClose={() => setAdding(false)} />}
      <ConfirmDialog
        open={confirming}
        onClose={() => setConfirming(false)}
        title={`Delete “${collection.name}”?`}
        message="The collection will be removed. The titles themselves stay in your library."
        onConfirm={() => {
          actions.deleteCollection(collection.id)
          toast('Collection deleted')
          navigate('/collections')
        }}
      />
    </div>
  )
}
