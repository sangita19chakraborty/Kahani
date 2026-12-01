import { Star } from 'lucide-react'
import { cn } from '../../utils/cn'

/** Compact star + score. Full star-input arrives with reviews in Phase 4. */
export default function Rating({ value, className }) {
  return (
    <span className={cn('relative inline-flex items-center gap-1 text-sm font-medium text-cocoa', className)}>
      <Star size={14} className="fill-butter-deep text-butter-deep" aria-hidden />
      {value.toFixed(1)}
      <span className="sr-only"> out of 5</span>
    </span>
  )
}
