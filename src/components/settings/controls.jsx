import { useId } from 'react'
import Chip from '../ui/Chip'
import { cn } from '../../utils/cn'

/** Accessible on/off switch with a label and optional helper text. */
export function Switch({ checked, onChange, label, hint, disabled = false, className }) {
  const id = useId()
  return (
    <div className={cn('flex items-start justify-between gap-4 py-3', className)}>
      <div className="min-w-0">
        <label htmlFor={id} className={cn('block text-[15px] font-medium', disabled ? 'text-cocoa-soft' : 'text-cocoa')}>{label}</label>
        {hint && <p id={`${id}-h`} className="mt-0.5 text-sm text-cocoa-soft">{hint}</p>}
      </div>
      <button id={id} type="button" role="switch" aria-checked={checked} aria-describedby={hint ? `${id}-h` : undefined} disabled={disabled} onClick={() => onChange(!checked)}
        className={cn('relative mt-0.5 h-7 w-12 shrink-0 rounded-full border transition-colors disabled:cursor-not-allowed disabled:opacity-50', checked ? 'border-cocoa bg-cocoa' : 'border-cocoa-line bg-ivory-deep')}>
        <span className={cn('absolute top-0.5 h-5 w-5 rounded-full bg-paper shadow-soft transition-all', checked ? 'left-6' : 'left-0.5')} />
      </button>
    </div>
  )
}

/** Multi-select chips (favourite languages / countries). */
export function ChipPicker({ legend, hint, options, value, onChange }) {
  const toggle = (o) => onChange(value.includes(o) ? value.filter((v) => v !== o) : [...value, o])
  return (
    <fieldset>
      <legend className="text-sm font-medium text-cocoa">{legend} <span className="font-normal text-cocoa-soft">· {value.length} selected</span></legend>
      {hint && <p className="mb-2 mt-0.5 text-sm text-cocoa-soft">{hint}</p>}
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map((o) => <Chip key={o} active={value.includes(o)} aria-pressed={value.includes(o)} onClick={() => toggle(o)} className="h-9 px-3.5">{o}</Chip>)}
      </div>
    </fieldset>
  )
}

/** A titled card for one block of settings. */
export function Panel({ title, description, children, className }) {
  return (
    <section className={cn('rounded-4xl bg-paper p-6 shadow-soft sm:p-8', className)}>
      <h2 className="font-display text-2xl text-cocoa">{title}</h2>
      {description && <p className="mt-1 max-w-2xl text-sm text-cocoa-soft">{description}</p>}
      <div className="mt-5 space-y-5">{children}</div>
    </section>
  )
}
