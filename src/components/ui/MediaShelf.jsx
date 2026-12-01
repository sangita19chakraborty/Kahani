import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import Shelf from './Shelf'
import MediaCard from '../cards/MediaCard'

export const SHELF_ITEM = 'w-[9.75rem] shrink-0 snap-start sm:w-44 lg:w-48'

/** A Shelf of catalogue cards. `seeAll` is a Discover URL; `ranked` numbers the cards. */
export default function MediaShelf({ items, ranked = false, seeAll, ...heading }) {
  return (
    <Shelf
      {...heading}
      action={
        seeAll && (
          <Link
            to={seeAll}
            className="hidden items-center gap-1 text-sm font-medium text-cocoa-soft hover:text-cocoa md:inline-flex"
          >
            See all <ArrowRight size={15} aria-hidden />
          </Link>
        )
      }
    >
      {items.map((item, i) => (
        <MediaCard key={item.id} item={item} rank={ranked ? i + 1 : undefined} className={SHELF_ITEM} />
      ))}
    </Shelf>
  )
}
