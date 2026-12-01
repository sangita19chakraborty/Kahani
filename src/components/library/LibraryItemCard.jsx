import { Link } from 'react-router-dom'
import { Heart, PenLine, SlidersHorizontal, Trash2 } from 'lucide-react'
import CoverArt from '../ui/CoverArt'
import Select from '../ui/Select'
import { Badge } from '../ui/Chip'
import { ProgressBar } from '../ui/Inputs'
import { useUserData } from '../../context/UserDataContext'
import { useDialogs } from '../../context/DialogsContext'
import { useToast } from '../../context/ToastContext'
import { STATUSES, STATUS_META, kindOf, percentOf, progressDetail, statusIcon, statusLabel } from '../../utils/library'
import { categoryLabel } from '../../utils/catalog'
import { cn } from '../../utils/cn'

/**
 * A title in the user's library. Editable (status select, progress, favourite, remove)
 * on the Library page; `readOnly` shows just the cover, status and progress (profile grids).
 */
export default function LibraryItemCard({ entry, readOnly = false, className }) {
  const { item } = entry
  const kind = kindOf(item)
  const { actions } = useUserData()
  const { openProgress } = useDialogs()
  const toast = useToast()
  const pct = percentOf(entry.progress)
  const showProgress = entry.status !== 'completed' && entry.status !== 'want' && pct > 0
  const meta = STATUS_META[entry.status]
  const StatusIcon = statusIcon(entry.status, kind)

  const setStatus = (status) => {
    actions.saveEntry(item.id, { status })
    toast(`Moved to ${statusLabel(status, kind)}`)
  }

  return (
    <article className={cn('group relative', className)}>
      <div className="relative overflow-hidden rounded-2xl shadow-soft transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-lift">
        <CoverArt
          kind={kind === 'reading' ? 'book' : 'poster'}
          title={item.title}
          creator={item.creator}
          tone={item.tone}
          motif={item.motif}
          language={item.language}
          image={item.image}
          label={categoryLabel(item.category)}
        />
        {readOnly ? (
          entry.favourite && (
            <span className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-paper/85 text-cocoa" aria-label="Favourite">
              <Heart size={16} className="fill-current" aria-hidden />
            </span>
          )
        ) : (
          <button
            type="button"
            onClick={() => actions.saveEntry(item.id, { favourite: !entry.favourite })}
            aria-pressed={entry.favourite}
            aria-label={entry.favourite ? `Remove ${item.title} from favourites` : `Add ${item.title} to favourites`}
            className={cn(
              'absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full backdrop-blur transition-colors',
              entry.favourite ? 'bg-blush text-cocoa' : 'bg-paper/80 text-cocoa-soft hover:bg-paper hover:text-cocoa',
            )}
          >
            <Heart size={16} strokeWidth={1.8} className={entry.favourite ? 'fill-current' : ''} aria-hidden />
          </button>
        )}
      </div>

      <div className="mt-3 px-0.5">
        <h3 className="line-clamp-1 font-sans text-[15px] font-semibold text-cocoa" title={item.title}><Link to={`/title/${item.id}`} className="hover:underline underline-offset-2">{item.title}</Link></h3>
        <p className="truncate text-xs text-cocoa-soft">{item.language} · {item.country} · {item.year}</p>

        {readOnly ? (
          <Badge tone={meta.tone} icon={StatusIcon} className="mt-2">{statusLabel(entry.status, kind)}</Badge>
        ) : (
          <Select
            id={`status-${item.id}`}
            label={`Status for ${item.title}`}
            value={entry.status}
            onChange={setStatus}
            options={STATUSES.map((s) => ({ id: s, label: statusLabel(s, kind) }))}
            className="mt-2"
          />
        )}

        {showProgress && (
          <div className="mt-2.5">
            <ProgressBar value={pct} label={`${item.title} progress`} />
            <p className="mt-1 truncate text-xs text-cocoa-soft">{progressDetail(entry)}</p>
          </div>
        )}

        {!readOnly && entry.status === 'completed' && (
          <Link
            to={`/journal?new=1&item=${encodeURIComponent(item.id)}`}
            className="mt-2.5 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-full border border-cocoa-line text-sm font-medium text-cocoa transition-colors hover:bg-butter/60"
          >
            <PenLine size={14} aria-hidden /> Write a review
          </Link>
        )}

        {!readOnly && (
          <div className="mt-2.5 flex items-center gap-2">
            <button
              type="button"
              onClick={() => openProgress(item)}
              className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full bg-blush text-sm font-medium text-cocoa transition-colors hover:bg-blush-deep/70"
            >
              <SlidersHorizontal size={14} aria-hidden /> Progress
            </button>
            <button
              type="button"
              onClick={() => {
                actions.removeEntry(item.id)
                toast('Removed from your library')
              }}
              aria-label={`Remove ${item.title} from library`}
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-cocoa-line text-cocoa-soft transition-colors hover:bg-ivory-deep hover:text-cocoa"
            >
              <Trash2 size={15} aria-hidden />
            </button>
          </div>
        )}
      </div>
    </article>
  )
}
