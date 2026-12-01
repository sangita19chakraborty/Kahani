import { useId } from 'react'
import { cn } from '../../utils/cn'

export const inputClass =
  'w-full rounded-2xl border border-cocoa-line bg-paper px-4 text-sm text-cocoa placeholder:text-cocoa-soft/70 transition-colors focus:border-blush-deep focus:outline-none focus:ring-2 focus:ring-blush disabled:opacity-60'

/** Label + control + hint/error. Pass a render function to receive the generated id. */
export function Field({ label, hint, error, children, className }) {
  const id = useId()
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-cocoa">{label}</label>
      {typeof children === 'function' ? children(id) : children}
      {error ? (
        <p className="mt-1.5 text-xs font-medium text-cocoa" role="alert">⚠ {error}</p>
      ) : (
        hint && <p className="mt-1.5 text-xs text-cocoa-soft">{hint}</p>
      )}
    </div>
  )
}

export function TextInput({ className, ...props }) {
  return <input className={cn(inputClass, 'h-11', className)} {...props} />
}

export function TextArea({ className, ...props }) {
  return <textarea className={cn(inputClass, 'min-h-24 resize-y py-3', className)} {...props} />
}

/** Pill radio group. options: [{id,label,icon?}] */
export function Segmented({ label, value, onChange, options, className }) {
  return (
    <div role="radiogroup" aria-label={label} className={cn('inline-flex rounded-full bg-ivory-deep p-1', className)}>
      {options.map(({ id, label: l, icon: Icon }) => {
        const active = id === value
        return (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(id)}
            className={cn(
              'inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-sm font-medium transition-colors',
              active ? 'bg-paper text-cocoa shadow-soft' : 'text-cocoa-soft hover:text-cocoa',
            )}
          >
            {Icon && <Icon size={14} aria-hidden />}
            {l}
          </button>
        )
      })}
    </div>
  )
}

/** Small progress bar used across cards and dialogs. */
export function ProgressBar({ value, label, className, tone = 'bg-sage-deep' }) {
  return (
    <div
      className={cn('h-2 overflow-hidden rounded-full bg-ivory-deep', className)}
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <div className={cn('h-full rounded-full transition-[width] duration-300', tone)} style={{ width: `${value}%` }} />
    </div>
  )
}
