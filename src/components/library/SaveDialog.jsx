import { useState } from 'react'
import { Check, Heart, Plus, Trash2, SlidersHorizontal } from 'lucide-react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import CoverArt from '../ui/CoverArt'
import { ProgressBar, TextInput } from '../ui/Inputs'
import { useUserData } from '../../context/UserDataContext'
import { useToast } from '../../context/ToastContext'
import { STATUSES, STATUS_META, kindOf, statusLabel, statusIcon, percentOf, progressDetail } from '../../utils/library'
import { categoryLabel } from '../../utils/catalog'
import { TONE_ORDER, hashOf } from '../../utils/tones'
import { cn } from '../../utils/cn'

/**
 * The "save to library" sheet opened by every card's bookmark button:
 * pick a status (adds it to the right library), favourite it, file it in collections,
 * or jump to the progress editor.
 */
export default function SaveDialog({ item, onClose, onOpenProgress }) {
  const { getEntry, collections, actions } = useUserData()
  const toast = useToast()
  const [newName, setNewName] = useState('')

  if (!item) return null
  const entry = getEntry(item.id)
  const kind = kindOf(item)

  const pick = (status) => {
    if (entry?.status === status) return
    actions.saveEntry(item.id, { status })
    toast(`${entry ? 'Moved to' : 'Added to'} ${statusLabel(status, kind)}`)
  }

  const toggleCollection = (c) => {
    if (c.itemIds.includes(item.id)) {
      actions.removeFromCollection(c.id, item.id)
      toast(`Removed from “${c.name}”`)
    } else {
      actions.addToCollection(c.id, item.id)
      toast(`Added to “${c.name}”`)
    }
  }

  const createAndAdd = (e) => {
    e.preventDefault()
    const name = newName.trim()
    if (!name) return
    actions.createCollection({ name, itemIds: [item.id], tone: TONE_ORDER[hashOf(name) % TONE_ORDER.length] })
    setNewName('')
    toast(`Created “${name}”`)
  }

  const remove = () => {
    actions.removeEntry(item.id)
    toast('Removed from your library')
  }

  return (
    <Modal
      open
      onClose={onClose}
      size="md"
      title="Save to your library"
      footer={
        <>
          {entry ? (
            <Button variant="ghost" size="sm" icon={Trash2} onClick={remove}>Remove from library</Button>
          ) : (
            <span />
          )}
          <Button onClick={onClose} data-autofocus>Done</Button>
        </>
      }
    >
      <div className="flex items-center gap-4 rounded-3xl bg-paper p-4 shadow-soft">
        <div className="w-14 shrink-0">
          <CoverArt compact kind={kind === 'reading' ? 'book' : 'poster'} title={item.title} tone={item.tone} motif={item.motif} image={item.image} />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-2 font-sans text-base font-semibold text-cocoa">{item.title}</h3>
          <p className="text-sm text-cocoa-soft">
            {categoryLabel(item.category)} · {item.language} · {item.year}
          </p>
        </div>
        {entry && (
          <button
            type="button"
            onClick={() => actions.saveEntry(item.id, { favourite: !entry.favourite })}
            aria-pressed={entry.favourite}
            aria-label={entry.favourite ? 'Remove from favourites' : 'Add to favourites'}
            className={cn('grid h-10 w-10 shrink-0 place-items-center rounded-full transition-colors', entry.favourite ? 'bg-blush text-cocoa' : 'bg-ivory-deep text-cocoa-soft hover:bg-blush')}
          >
            <Heart size={18} className={entry.favourite ? 'fill-current' : ''} aria-hidden />
          </button>
        )}
      </div>

      <h3 className="mb-2 mt-6 text-sm font-semibold uppercase tracking-[0.14em] text-cocoa-soft">
        {kind === 'reading' ? 'Reading library' : 'Watching library'}
      </h3>
      <div role="radiogroup" aria-label="Library status" className="grid gap-2 sm:grid-cols-2">
        {STATUSES.map((s) => {
          const Icon = statusIcon(s, kind)
          const active = entry?.status === s
          return (
            <button
              key={s}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => pick(s)}
              className={cn(
                'flex items-center gap-3 rounded-2xl border px-4 py-3 text-left text-sm font-medium transition-colors',
                active ? 'border-cocoa bg-blush/60' : 'border-cocoa-line bg-paper hover:border-blush-deep hover:bg-blush/30',
              )}
            >
              <Icon size={17} strokeWidth={1.8} aria-hidden />
              <span className="flex-1">{statusLabel(s, kind)}</span>
              {active && <Check size={16} aria-hidden />}
            </button>
          )
        })}
      </div>

      {entry && (
        <div className="mt-4 rounded-2xl bg-ivory-deep p-4">
          <div className="flex items-center justify-between gap-3 text-sm">
            <span className="text-cocoa-soft">{progressDetail(entry)}</span>
            <Button variant="soft" size="sm" icon={SlidersHorizontal} onClick={() => onOpenProgress(item)}>Update progress</Button>
          </div>
          <ProgressBar value={percentOf(entry.progress)} label="Progress" className="mt-3 bg-paper" />
        </div>
      )}

      <h3 className="mb-2 mt-6 text-sm font-semibold uppercase tracking-[0.14em] text-cocoa-soft">Collections</h3>
      {collections.length > 0 && (
        <ul className="grid gap-2">
          {collections.map((c) => {
            const inside = c.itemIds.includes(item.id)
            return (
              <li key={c.id}>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={inside}
                  onClick={() => toggleCollection(c)}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-2xl border px-4 py-2.5 text-left text-sm transition-colors',
                    inside ? 'border-cocoa bg-sage/60' : 'border-cocoa-line bg-paper hover:border-blush-deep',
                  )}
                >
                  <span className={cn('grid h-5 w-5 place-items-center rounded-md border', inside ? 'border-cocoa bg-cocoa text-ivory' : 'border-cocoa-muted')}>
                    {inside && <Check size={13} aria-hidden />}
                  </span>
                  <span className="flex-1 truncate font-medium text-cocoa">{c.name}</span>
                  <span className="text-xs text-cocoa-soft">{c.itemIds.length}</span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
      <form onSubmit={createAndAdd} className="mt-3 flex gap-2">
        <TextInput value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="New collection name…" aria-label="New collection name" maxLength={60} className="h-10" />
        <Button type="submit" variant="soft" size="md" icon={Plus} className="h-10" disabled={!newName.trim()}>Create</Button>
      </form>
    </Modal>
  )
}

export { STATUS_META }
