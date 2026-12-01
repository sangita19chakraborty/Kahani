import { MOTIFS } from '../ui/CoverArt'
import { CATEGORY_BY_ID } from '../../data/eventCategories'
import { dateParts } from '../../utils/events'
import { TONES } from '../../utils/tones'
import { cn } from '../../utils/cn'

/**
 * Generated poster art for an event (original artwork — pastel gradient, motif, date stamp, title).
 * Real listings would pass `event.poster` (an image URL) instead.
 */
export default function EventPoster({ event, size = 'card', className }) {
  const cat = CATEGORY_BY_ID[event.category]
  const t = TONES[cat.tone]
  const Icon = cat.icon
  const d = dateParts(event.start)
  const big = size === 'hero'
  return (
    <div className={cn('relative isolate aspect-[3/4] w-full overflow-hidden rounded-2xl', className)} role="img" aria-label={`Poster for ${event.title}`}>
      {event.poster ? <img src={event.poster} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" /> : (
        <>
          <div className={cn('absolute inset-0 bg-gradient-to-br', t.grad)} aria-hidden />
          <svg viewBox="0 0 200 300" preserveAspectRatio="xMidYMid slice" className={cn('absolute inset-0 h-full w-full opacity-70', t.deep)} aria-hidden>{MOTIFS[event.motif % MOTIFS.length]}</svg>
          <div className="absolute inset-0 bg-gradient-to-t from-paper/80 via-paper/10 to-transparent" aria-hidden />
        </>
      )}
      <span className={cn('absolute left-3 top-3 grid place-items-center rounded-full bg-paper/90 text-cocoa shadow-soft', big ? 'h-11 w-11' : 'h-8 w-8')}><Icon size={big ? 20 : 15} aria-hidden /></span>
      <span className={cn('absolute right-3 top-3 flex flex-col items-center rounded-xl bg-paper/90 px-2.5 py-1 text-cocoa shadow-soft', big && 'px-3.5 py-1.5')}>
        <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-cocoa-soft">{d.month}</span>
        <span className={cn('font-display leading-none', big ? 'text-3xl' : 'text-xl')}>{d.day}</span>
      </span>
      <p className={cn('absolute inset-x-3 bottom-3 line-clamp-3 text-balance font-display leading-tight text-cocoa', big ? 'text-2xl' : 'text-[15px]')}>{event.title}</p>
    </div>
  )
}
