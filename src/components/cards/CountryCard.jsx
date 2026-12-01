import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { TONES } from '../../utils/tones'
import { slugify } from '../../utils/slug'
import { cn } from '../../utils/cn'
import { CATALOG, getLanguages } from '../../utils/catalog'

/** Tall country tile → /country/:slug. */
export default function CountryCard({ country, className }) {
  const items = CATALOG.filter((i) => i.country === country.name)
  const languages = getLanguages(items)
  return (
    <Link
      to={`/country/${slugify(country.name)}`}
      className={cn(
        'group relative flex h-56 flex-col justify-between overflow-hidden rounded-3xl p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-lift',
        TONES[country.tone].bg,
        className,
      )}
    >
      <span
        aria-hidden
        className={cn('pointer-events-none absolute -right-3 -top-4 select-none font-display text-[84px] leading-none opacity-50', TONES[country.tone].deep)}
      >
        {country.native.slice(0, 2)}
      </span>
      <ArrowUpRight
        size={18}
        className="relative self-end text-cocoa-soft transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
        aria-hidden
      />
      <div className="relative">
        <h3 className="text-2xl leading-tight text-cocoa">{country.name}</h3>
        <p className="mt-1 text-sm text-cocoa-soft">
          {items.length} titles · {languages.slice(0, 2).join(', ')}
          {languages.length > 2 ? ` +${languages.length - 2}` : ''}
        </p>
      </div>
    </Link>
  )
}
