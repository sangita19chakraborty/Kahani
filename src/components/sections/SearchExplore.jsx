import { Link } from 'react-router-dom'
import SearchBar from '../navigation/SearchBar'
import SectionHeading from '../ui/SectionHeading'
import { CATEGORIES } from '../../data/categories'
import { TONES } from '../../utils/tones'
import { cn } from '../../utils/cn'

const SUGGESTIONS = ['Korean romance', 'Anime', 'Hindi cinema', 'Turkish drama', 'Documentary', 'Japan', 'Magical realism']

/** Big search box, suggested searches and a tile per content category. */
export default function SearchExplore() {
  return (
    <section className="rounded-4xl bg-lavender/60 px-5 py-9 sm:px-10 sm:py-12">
      <SectionHeading
        eyebrow="Search & explore"
        title="What are you in the mood for?"
        subtitle="Search by title, country, language or genre — or start from a category."
      />
      <SearchBar size="lg" scope="catalog" className="mt-7 max-w-3xl" />

      <p className="mt-5 flex flex-wrap items-center gap-2 text-sm text-cocoa-soft">
        <span>Try:</span>
        {SUGGESTIONS.map((s) => (
          <Link
            key={s}
            to={`/discover?q=${encodeURIComponent(s)}`}
            className="rounded-full bg-paper/80 px-3.5 py-1.5 font-medium text-cocoa transition-colors hover:bg-blush"
          >
            {s}
          </Link>
        ))}
      </p>

      <ul className="mt-8 grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-9">
        {CATEGORIES.map(({ id, label, icon: Icon, tone }) => (
          <li key={id}>
            <Link
              to={`/discover?category=${id}`}
              className="group flex flex-col items-center gap-2 rounded-2xl bg-paper/70 px-2 py-4 text-center transition-all hover:-translate-y-0.5 hover:bg-paper hover:shadow-soft"
            >
              <span className={cn('grid h-11 w-11 place-items-center rounded-full text-cocoa', TONES[tone].bg)}>
                <Icon size={20} strokeWidth={1.6} aria-hidden />
              </span>
              <span className="text-[13px] font-medium leading-tight text-cocoa">{label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
