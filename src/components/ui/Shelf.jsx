import { useRef } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import SectionHeading from './SectionHeading'

const TRACK =
  'no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:gap-5 sm:px-6 lg:-mx-8 lg:px-8'

/** Snap-scrolling row with no heading. Children need a fixed width + `shrink-0 snap-start`. */
export function ScrollRow({ children, className = '' }) {
  return <div className={`${TRACK} ${className}`}>{children}</div>
}

/**
 * Headed horizontal "shelf" with prev/next arrows.
 * Children should have a fixed width (e.g. w-40) and `shrink-0 snap-start`.
 */
export default function Shelf({ title, subtitle, eyebrow, action, children }) {
  const track = useRef(null)

  const scroll = (dir) => {
    const el = track.current
    if (!el) return
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: 'smooth' })
  }

  return (
    <section>
      <SectionHeading
        eyebrow={eyebrow}
        title={title}
        subtitle={subtitle}
        action={
          <div className="flex items-center gap-3">
            {action}
            <div className="hidden gap-2 sm:flex">
              {[
                { dir: -1, Icon: ChevronLeft, label: 'Scroll left' },
                { dir: 1, Icon: ChevronRight, label: 'Scroll right' },
              ].map(({ dir, Icon, label }) => (
                <button
                  key={dir}
                  type="button"
                  onClick={() => scroll(dir)}
                  aria-label={`${label}: ${title}`}
                  className="grid h-10 w-10 place-items-center rounded-full border border-cocoa-line bg-paper text-cocoa-soft transition-colors hover:bg-blush hover:text-cocoa"
                >
                  <Icon size={18} strokeWidth={1.8} aria-hidden />
                </button>
              ))}
            </div>
          </div>
        }
      />
      <div ref={track} className={`${TRACK} mt-6`}>
        {children}
      </div>
    </section>
  )
}
