import { Link } from 'react-router-dom'
import { Bookmark } from 'lucide-react'
import { cn } from '../../utils/cn'
import Rating from '../ui/Rating'
import { Badge } from '../ui/Chip'
import { useUserData } from '../../context/UserDataContext'
import { useDialogs } from '../../context/DialogsContext'
import { kindOf, statusLabel } from '../../utils/library'

/**
 * Base card for any piece of content. Shows (with the cover's type label):
 * title · original language · country · genre · year · rating.
 * BookCard and ScreenCard compose this; MediaCard picks between them.
 * `rank` adds a numbered badge (used by Trending). The bookmark opens the app-wide
 * "save to library" dialog and fills in when the title is in the user's library.
 */
export default function ContentCard({ item, cover, title, language, country, genre, year, rating, rank, className }) {
  const { getEntry } = useUserData()
  const { openSave } = useDialogs()
  const entry = item ? getEntry(item.id) : null
  const saved = !!entry

  return (
    <article className={cn('group relative', className)}>
      <div className="relative overflow-hidden rounded-2xl shadow-soft transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-lift">
        {item ? <Link to={`/title/${item.id}`} tabIndex={-1} aria-hidden="true" className="block">{cover}</Link> : cover}
        {rank != null && (
          <span className="absolute bottom-3 right-3 grid h-8 min-w-8 place-items-center rounded-full bg-cocoa px-2 font-display text-sm text-ivory">
            {rank}
          </span>
        )}
        <button
          type="button"
          onClick={() => openSave(item)}
          aria-haspopup="dialog"
          aria-label={saved ? `${title}: ${statusLabel(entry.status, kindOf(item))}. Change library status` : `Save ${title} to library`}
          className={cn(
            'absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full backdrop-blur transition-colors',
            saved ? 'bg-cocoa text-ivory' : 'bg-paper/80 text-cocoa-soft hover:bg-paper hover:text-cocoa',
          )}
        >
          <Bookmark size={16} strokeWidth={1.8} className={saved ? 'fill-current' : ''} aria-hidden />
        </button>
      </div>
      <div className="mt-3 px-0.5">
        <h3 className="line-clamp-1 font-sans text-[15px] font-semibold leading-snug text-cocoa" title={title}>
          {item ? <Link to={`/title/${item.id}`} className="hover:underline underline-offset-2">{title}</Link> : title}
        </h3>
        <p className="mt-1 flex items-center gap-1.5 text-xs text-cocoa-soft">
          <Badge tone="lavender" className="shrink-0 px-2 py-0.5 text-[11px]">{language}</Badge>
          <span className="truncate">{country}</span>
        </p>
        <div className="mt-1.5 flex items-center justify-between gap-2">
          <span className="truncate text-xs text-cocoa-soft">
            {genre} · {year}
          </span>
          {rating != null && <Rating value={rating} className="shrink-0" />}
        </div>
      </div>
    </article>
  )
}
