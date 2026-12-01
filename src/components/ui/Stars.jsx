import { useState } from 'react'
import { Star } from 'lucide-react'
import { cn } from '../../utils/cn'

/** Five stars with half-star precision. Display only. */
export function Stars({ value = 0, size = 14, className }) {
  return (
    <span className={cn('inline-flex items-center gap-0.5', className)} role="img" aria-label={`${value} out of 5 stars`}>
      {[0, 1, 2, 3, 4].map((i) => {
        const fill = Math.max(0, Math.min(1, value - i))
        return (
          <span key={i} className="relative inline-block" style={{ width: size, height: size }} aria-hidden>
            <Star size={size} strokeWidth={1.6} className="absolute inset-0 text-cocoa-muted/50" />
            <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
              <Star size={size} strokeWidth={1.6} className="fill-butter-deep text-butter-deep" />
            </span>
          </span>
        )
      })}
    </span>
  )
}

/**
 * Half-star rating input. Click a half to rate, or focus it and use ←/→ (0.5 steps), Home/End.
 * Exposed as an ARIA slider so assistive tech announces "3.5 out of 5".
 */
export function StarInput({ value, onChange, size = 30, id, 'aria-describedby': describedBy }) {
  const [hover, setHover] = useState(null)
  const shown = hover ?? value
  const at = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const raw = ((e.clientX - rect.left) / rect.width) * 5
    return Math.min(5, Math.max(0.5, Math.ceil(raw * 2) / 2))
  }
  const onKey = (e) => {
    const step = { ArrowRight: 0.5, ArrowUp: 0.5, ArrowLeft: -0.5, ArrowDown: -0.5 }[e.key]
    if (step) {
      e.preventDefault()
      onChange(Math.min(5, Math.max(0, (value || 0) + step)))
    } else if (e.key === 'Home') onChange(0)
    else if (e.key === 'End') onChange(5)
  }
  return (
    <div className="flex items-center gap-3">
      <div
        id={id}
        role="slider"
        tabIndex={0}
        aria-label="Your rating"
        aria-describedby={describedBy}
        aria-valuemin={0}
        aria-valuemax={5}
        aria-valuenow={value}
        aria-valuetext={value ? `${value} out of 5 stars` : 'Not rated'}
        onKeyDown={onKey}
        onClick={(e) => onChange(at(e))}
        onMouseMove={(e) => setHover(at(e))}
        onMouseLeave={() => setHover(null)}
        className="cursor-pointer rounded-lg"
        style={{ width: size * 5 + 8 }}
      >
        <Stars value={shown} size={size} className="pointer-events-none" />
      </div>
      <span className="min-w-[3.5rem] font-display text-xl text-cocoa">{shown ? shown.toFixed(1) : '—'}</span>
      {value > 0 && (
        <button type="button" onClick={() => onChange(0)} className="text-xs text-cocoa-soft underline underline-offset-2 hover:text-cocoa">
          Clear
        </button>
      )}
    </div>
  )
}
