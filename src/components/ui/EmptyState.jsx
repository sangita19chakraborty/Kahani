import { cn } from '../../utils/cn'
import { TONES } from '../../utils/tones'

/** Friendly placeholder for lists with nothing in them (yet). */
export default function EmptyState({ icon: Icon, title, description, action, tone = 'lavender', className }) {
  return (
    <div
      className={cn(
        'flex flex-col items-center rounded-4xl border border-dashed px-6 py-14 text-center',
        TONES[tone].border,
        'bg-paper/60',
        className,
      )}
    >
      {Icon && (
        <div className={cn('mb-5 grid h-16 w-16 place-items-center rounded-full text-cocoa', TONES[tone].bg)}>
          <Icon size={26} strokeWidth={1.5} aria-hidden />
        </div>
      )}
      <h3 className="text-xl text-cocoa">{title}</h3>
      {description && <p className="mt-2 max-w-md text-pretty text-[15px] text-cocoa-soft">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}
