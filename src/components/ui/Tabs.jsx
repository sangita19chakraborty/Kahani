import { cn } from '../../utils/cn'

/** Underline-free pill tabs. Controlled: pass `value` + `onChange`. */
export default function Tabs({ tabs, value, onChange, className }) {
  return (
    <div
      role="tablist"
      className={cn('no-scrollbar flex gap-1 overflow-x-auto rounded-full bg-ivory-deep p-1', className)}
    >
      {tabs.map((tab) => {
        const active = tab.id === value
        return (
          <button
            key={tab.id}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange(tab.id)}
            className={cn(
              'h-10 shrink-0 rounded-full px-5 text-sm font-medium transition-colors',
              active ? 'bg-paper text-cocoa shadow-soft' : 'text-cocoa-soft hover:text-cocoa',
            )}
          >
            {tab.label}
          </button>
        )
      })}
    </div>
  )
}
