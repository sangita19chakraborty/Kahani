import { cn } from '../../utils/cn'

/**
 * Editorial section heading: small eyebrow, serif title, optional subtitle and action slot.
 * `as` lets pages use h1 for the top heading and h2 for the rest.
 */
export default function SectionHeading({
  eyebrow,
  title,
  subtitle,
  action,
  as: Tag = 'h2',
  size = 'md',
  className,
}) {
  return (
    <div className={cn('flex items-end justify-between gap-4', className)}>
      <div className="min-w-0">
        {eyebrow && (
          <p className="mb-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-cocoa-soft">{eyebrow}</p>
        )}
        <Tag
          className={cn(
            'text-balance leading-[1.1] text-cocoa',
            size === 'lg' ? 'text-4xl sm:text-5xl' : 'text-2xl sm:text-3xl',
          )}
        >
          {title}
        </Tag>
        {subtitle && <p className="mt-2 max-w-2xl text-pretty text-[15px] text-cocoa-soft">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}
