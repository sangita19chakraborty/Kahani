import { Languages } from 'lucide-react'
import { Avatar } from './ProfileCard'
import CoverArt from '../ui/CoverArt'
import Rating from '../ui/Rating'
import { Badge } from '../ui/Chip'
import { categoryLabel } from '../../utils/catalog'

/** A community review. `translatedFrom` hints at the multilingual reviews coming in Phase 4. */
export default function ReviewCard({ review, item, className }) {
  return (
    <article className={`card-surface flex flex-col p-5 ${className ?? ''}`}>
      <header className="flex items-center gap-3">
        <Avatar name={review.user} tone={review.tone} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-cocoa">{review.user}</p>
          <p className="text-xs text-cocoa-soft">{review.time}</p>
        </div>
        <Rating value={review.rating} />
      </header>
      <p className="mt-4 line-clamp-4 flex-1 text-pretty font-display text-[17px] italic leading-relaxed text-cocoa">
        “{review.text}”
      </p>
      {review.translatedFrom && (
        <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-cocoa-soft">
          <Languages size={13} aria-hidden /> Translated from {review.translatedFrom}
        </p>
      )}
      <footer className="mt-4 flex items-center gap-3 border-t border-cocoa-line pt-4">
        <div className="w-10 shrink-0">
          <CoverArt compact title={item.title} tone={item.tone} motif={item.motif} image={item.image} />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-cocoa">{item.title}</p>
          <p className="flex items-center gap-1.5 text-xs text-cocoa-soft">
            <Badge tone="lavender" className="px-2 py-0.5 text-[11px]">{item.language}</Badge>
            <span className="truncate">{categoryLabel(item.category)} · {item.country}</span>
          </p>
        </div>
      </footer>
    </article>
  )
}
