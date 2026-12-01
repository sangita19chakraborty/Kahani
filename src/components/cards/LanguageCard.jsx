import { Link } from 'react-router-dom'
import { TONES } from '../../utils/tones'
import { slugify } from '../../utils/slug'
import { cn } from '../../utils/cn'
import { countBy } from '../../utils/catalog'

/** Language tile showing the native name large → /language/:slug. */
export default function LanguageCard({ language, className }) {
  return (
    <Link
      to={`/language/${slugify(language.name)}`}
      className={cn(
        'group flex items-center justify-between gap-3 rounded-3xl px-5 py-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lift',
        TONES[language.tone].bg,
        className,
      )}
    >
      <div className="min-w-0">
        <p className="truncate font-display text-2xl leading-tight text-cocoa">{language.native}</p>
        <p className="text-sm text-cocoa-soft">{language.name}</p>
      </div>
      <span className="shrink-0 rounded-full bg-paper/70 px-3 py-1 text-xs font-medium text-cocoa">
        {countBy('language', language.name)}
      </span>
    </Link>
  )
}
