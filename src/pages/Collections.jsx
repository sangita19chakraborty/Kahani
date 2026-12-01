import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Folder, Plus } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import CollectionCard from '../components/cards/CollectionCard'
import CollectionFormDialog from '../components/library/CollectionFormDialog'
import EmptyState from '../components/ui/EmptyState'
import Button from '../components/ui/Button'
import { useUserData } from '../context/UserDataContext'
import { useToast } from '../context/ToastContext'

/** All of the user's collections; create new ones here. Public ones also appear on the profile. */
export default function Collections() {
  const { collections, actions } = useUserData()
  const toast = useToast()
  const navigate = useNavigate()
  const [creating, setCreating] = useState(false)

  const create = (values) => {
    const c = actions.createCollection(values)
    setCreating(false)
    toast(`Created “${c.name}”`)
    navigate(`/collections/${c.id}`)
  }

  return (
    <>
      <PageHeader
        tone="lavender"
        eyebrow="My Collections"
        title="Boards for the things you love"
        subtitle="Curate books, films and series into collections. Make them public to show them on your profile."
        action={<Button icon={Plus} onClick={() => setCreating(true)} className="hidden sm:inline-flex">New collection</Button>}
      />
      <div className="page-container pt-10">
        <div className="mb-6 sm:hidden">
          <Button icon={Plus} onClick={() => setCreating(true)}>New collection</Button>
        </div>
        {collections.length ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4 xl:grid-cols-5">
            {collections.map((c) => (
              <CollectionCard key={c.id} collection={c} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Folder}
            tone="butter"
            title="No collections yet"
            description="Try “Comfort Movies”, “Books That Changed My Life” or “Japanese Movies to Watch”."
            action={<Button icon={Plus} onClick={() => setCreating(true)}>Create your first collection</Button>}
          />
        )}
      </div>
      {creating && <CollectionFormDialog open onClose={() => setCreating(false)} onSubmit={create} />}
    </>
  )
}
