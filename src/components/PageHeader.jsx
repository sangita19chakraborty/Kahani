import { cn } from '../utils/cn'
import { TONES } from '../utils/tones'
import SectionHeading from './ui/SectionHeading'

/** Top-of-page banner used by Discover, Community, Journal and Events. */
export default function PageHeader({ eyebrow, title, subtitle, tone = 'lavender', action, children }) {
  return (
    <div className={cn('relative overflow-hidden', TONES[tone].bg)}>
      <div className={cn('pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full opacity-50', TONES[tone].dot)} aria-hidden />
      <div className="pointer-events-none absolute -bottom-24 right-40 hidden h-56 w-56 rounded-full bg-paper/40 md:block" aria-hidden />
      <div className="page-container relative py-12 sm:py-16">
        <SectionHeading as="h1" size="lg" eyebrow={eyebrow} title={title} subtitle={subtitle} action={action} />
        {children && <div className="mt-8">{children}</div>}
      </div>
    </div>
  )
}
