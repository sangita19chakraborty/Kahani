import { Link } from 'react-router-dom'
import { Folder, Globe, Lock } from 'lucide-react'
import CoverArt from '../ui/CoverArt'
import { CATALOG_BY_ID } from '../../utils/catalog'
import { TONES } from '../../utils/tones'
import { cn } from '../../utils/cn'

/** 2×2 mosaic of the first four covers in a collection, on the collection's colour. */
export function CollectionCover({ collection, className }) {
  const items = collection.itemIds.map((id) => CATALOG_BY_ID[id]).filter(Boolean).slice(0, 4)
  return (
    <div className={cn('relative aspect-square w-full overflow-hidden rounded-3xl p-3', TONES[collection.tone].bg, className)}>
      {items.length === 0 ? (
        <div className="grid h-full w-full place-items-center">
          <Folder size={34} strokeWidth={1.3} className="text-cocoa-soft" aria-hidden />
        </div>
      ) : (
        <div className="grid h-full grid-cols-2 grid-rows-2 gap-2">
          {[0, 1, 2, 3].map((i) =>
            items[i] ? (
              <CoverArt
                key={items[i].id}
                compact
                ratio="aspect-auto h-full"
                title={items[i].title}
                tone={items[i].tone}
                motif={items[i].motif}
                image={items[i].image}
                className="rounded-xl shadow-soft"
              />
            ) : (
              <div key={i} className="rounded-xl bg-paper/40" aria-hidden />
            ),
          )}
        </div>
      )}
    </div>
  )
}

export function VisibilityBadge({ visibility, className }) {
  const isPublic = visibility === 'public'
  const Icon = isPublic ? Globe : Lock
  return (
    <span className={cn('inline-flex items-center gap-1 text-xs font-medium text-cocoa-soft', className)}>
      <Icon size={12} aria-hidden /> {isPublic ? 'Public' : 'Private'}
    </span>
  )
}

/** Collection tile → /collections/:id */
export default function CollectionCard({ collection, className }) {
  return (
    <Link
      to={`/collections/${collection.id}`}
      className={cn('group block rounded-3xl transition-all duration-300 hover:-translate-y-1', className)}
    >
      <CollectionCover collection={collection} className="shadow-soft transition-shadow group-hover:shadow-lift" />
      <div className="mt-3 px-1">
        <h3 className="line-clamp-1 font-display text-lg leading-tight text-cocoa">{collection.name}</h3>
        <p className="mt-0.5 flex items-center gap-2 text-xs text-cocoa-soft">
          {collection.itemIds.length} {collection.itemIds.length === 1 ? 'title' : 'titles'}
          <span aria-hidden>·</span>
          <VisibilityBadge visibility={collection.visibility} />
        </p>
      </div>
    </Link>
  )
}
