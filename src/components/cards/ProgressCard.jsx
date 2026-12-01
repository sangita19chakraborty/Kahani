import { Play, BookOpen } from 'lucide-react'
import CoverArt from '../ui/CoverArt'
import Button from '../ui/Button'
import { Badge } from '../ui/Chip'
import { categoryLabel } from '../../utils/catalog'

/** "Continue reading / watching" row: small cover, progress bar, resume button. */
export default function ProgressCard({ item, progress, detail, onResume }) {
  const isBook = item.category === 'book'
  return (
    <article className="card-surface flex items-center gap-4 p-4">
      <div className="w-16 shrink-0 sm:w-20">
        <CoverArt
          compact
          kind={isBook ? 'book' : 'poster'}
          title={item.title}
          tone={item.tone}
          motif={item.motif}
          image={item.image}
        />
      </div>
      <div className="min-w-0 flex-1">
        <Badge tone="lavender" className="px-2 py-0.5 text-[11px]">
          {categoryLabel(item.category)} · {item.language}
        </Badge>
        <h3 className="mt-1.5 line-clamp-1 font-sans text-[15px] font-semibold text-cocoa">{item.title}</h3>
        <p className="line-clamp-1 text-xs text-cocoa-soft">{detail}</p>
        <div className="mt-3 flex items-center gap-3">
          <div
            className="h-2 flex-1 overflow-hidden rounded-full bg-ivory-deep"
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`${item.title} progress`}
          >
            <div className="h-full rounded-full bg-sage-deep" style={{ width: `${progress}%` }} />
          </div>
          <span className="w-9 text-right text-xs font-medium text-cocoa-soft">{progress}%</span>
        </div>
      </div>
      <Button
        variant="soft"
        size="sm"
        icon={isBook ? BookOpen : Play}
        onClick={onResume}
        className="hidden shrink-0 sm:inline-flex"
        aria-label={`${isBook ? 'Continue reading' : 'Continue watching'} ${item.title}`}
      >
        Update
      </Button>
    </article>
  )
}
