import { cn } from '../../utils/cn'
import { TONES } from '../../utils/tones'

/** Small static label (genre, language, status…). */
export function Badge({ tone = 'lavender', icon: Icon, className, children }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-cocoa',
        TONES[tone].bg,
        className,
      )}
    >
      {Icon && <Icon size={12} strokeWidth={2} aria-hidden />}
      {children}
    </span>
  )
}

/** Selectable pill used by filters and quick-pick rows. */
export default function Chip({ active = false, icon: Icon, className, children, ...rest }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={cn(
        'inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-full border px-4 text-sm font-medium transition-colors duration-200',
        active
          ? 'border-cocoa bg-cocoa text-ivory'
          : 'border-cocoa-line bg-paper text-cocoa-soft hover:border-blush-deep hover:bg-blush/50 hover:text-cocoa',
        className,
      )}
      {...rest}
    >
      {Icon && <Icon size={15} strokeWidth={1.8} aria-hidden />}
      {children}
    </button>
  )
}
