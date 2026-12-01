import { ChevronDown } from 'lucide-react'
import { cn } from '../../utils/cn'

/**
 * Pill-styled native select (keeps mobile pickers and keyboard behaviour for free).
 * `options` may be strings or {id,label}.
 */
export default function Select({ id, label, value, onChange, options, allLabel, className, disabled }) {
  const items = options.map((o) => (typeof o === 'string' ? { id: o, label: o } : o))
  const active = value !== 'all'
  return (
    <div className={cn('relative', className)}>
      <label htmlFor={id} className="sr-only">{label}</label>
      <select
        id={id}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          'h-10 w-full cursor-pointer appearance-none truncate rounded-full border pl-4 pr-9 text-sm font-medium text-cocoa transition-colors focus:outline-none focus:ring-2 focus:ring-blush',
          active ? 'border-cocoa bg-blush/50' : 'border-cocoa-line bg-paper hover:border-blush-deep',
        )}
      >
        {allLabel && <option value="all">{allLabel}</option>}
        {items.map((o) => (
          <option key={o.id} value={o.id}>{o.label}</option>
        ))}
      </select>
      <ChevronDown size={15} className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-cocoa-soft" aria-hidden />
    </div>
  )
}
