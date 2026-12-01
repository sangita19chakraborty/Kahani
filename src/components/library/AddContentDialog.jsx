import { useMemo, useState } from 'react'
import { Check, Plus, Search } from 'lucide-react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import CoverArt from '../ui/CoverArt'
import { inputClass } from '../ui/Inputs'
import EmptyState from '../ui/EmptyState'
import { filterCatalog, categoryLabel } from '../../utils/catalog'
import { useUserData } from '../../context/UserDataContext'
import { cn } from '../../utils/cn'

/** Search the catalogue and add/remove titles for one collection. Changes apply immediately. */
export default function AddContentDialog({ collection, onClose }) {
  const { actions } = useUserData()
  const [q, setQ] = useState('')
  const results = useMemo(() => filterCatalog({ q, sort: 'popular' }).slice(0, 30), [q])

  return (
    <Modal
      open
      onClose={onClose}
      size="md"
      title="Add to this collection"
      description={`Search any book, film or series for “${collection.name}”.`}
      footer={
        <>
          <span className="text-sm text-cocoa-soft">{collection.itemIds.length} in collection</span>
          <Button onClick={onClose}>Done</Button>
        </>
      }
    >
      <div className="relative">
        <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-cocoa-soft" aria-hidden />
        <input
          data-autofocus
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search title, country, language, genre…"
          aria-label="Search the catalogue"
          className={cn(inputClass, 'h-11 pl-11 [&::-webkit-search-cancel-button]:hidden')}
        />
      </div>

      {results.length === 0 ? (
        <EmptyState className="mt-4 py-10" title="No matches" description="Try a different word." />
      ) : (
        <ul className="mt-4 grid gap-2">
          {results.map((item) => {
            const inside = collection.itemIds.includes(item.id)
            return (
              <li key={item.id} className="flex items-center gap-3 rounded-2xl bg-paper p-2.5 pr-3 shadow-soft">
                <div className="w-10 shrink-0">
                  <CoverArt compact title={item.title} tone={item.tone} motif={item.motif} image={item.image} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-cocoa">{item.title}</p>
                  <p className="truncate text-xs text-cocoa-soft">
                    {categoryLabel(item.category)} · {item.language} · {item.year}
                  </p>
                </div>
                <Button
                  size="sm"
                  variant={inside ? 'primary' : 'soft'}
                  icon={inside ? Check : Plus}
                  aria-pressed={inside}
                  aria-label={`${inside ? 'Remove' : 'Add'} ${item.title}`}
                  onClick={() => (inside ? actions.removeFromCollection(collection.id, item.id) : actions.addToCollection(collection.id, item.id))}
                >
                  {inside ? 'Added' : 'Add'}
                </Button>
              </li>
            )
          })}
        </ul>
      )}
    </Modal>
  )
}
