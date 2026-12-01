import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Shuffle, Telescope } from 'lucide-react'
import SectionHeading from '../ui/SectionHeading'
import Button from '../ui/Button'
import { ScrollRow } from '../ui/Shelf'
import { SHELF_ITEM } from '../ui/MediaShelf'
import MediaCard from '../cards/MediaCard'
import { Badge } from '../ui/Chip'
import { comfortZone } from '../../utils/recommend'
import { slugify } from '../../utils/slug'

/**
 * "Explore Beyond Your Comfort Zone".
 * Suggests titles from countries AND languages the user hasn't explored, grouped by what they
 * already love. The panel at the top shows what we treat as their comfort zone, so the logic
 * is transparent. "Surprise me" rotates which countries lead each row.
 */
export default function ComfortZone({ user }) {
  const [seed, setSeed] = useState(0)
  const blocks = useMemo(() => comfortZone(user, seed), [user, seed])
  const { countries, languages } = user.interests

  return (
    <section className="rounded-4xl bg-sage/50 px-5 py-9 sm:px-10 sm:py-12">
      <SectionHeading
        eyebrow="Beyond your usual"
        title="Explore beyond your comfort zone"
        subtitle="International picks from countries and languages you haven’t explored yet — chosen from what you already love."
        action={
          <Button variant="primary" size="sm" icon={Shuffle} onClick={() => setSeed((s) => s + 1)}>
            Surprise me
          </Button>
        }
      />

      <div className="mt-6 flex flex-wrap items-center gap-2 rounded-2xl bg-paper/70 px-4 py-3 text-sm text-cocoa-soft">
        <Telescope size={16} aria-hidden />
        <span>Your usual:</span>
        {countries.map((c) => <Badge key={c} tone="sage">{c}</Badge>)}
        {languages.map((l) => <Badge key={l} tone="lavender">{l}</Badge>)}
        <span className="text-cocoa-muted">— so we’ll look elsewhere.</span>
      </div>

      <div className="mt-10 space-y-10">
        {blocks.map((block) => (
          <div key={block.id}>
            <h3 className="text-2xl text-cocoa">{block.title}</h3>
            <p className="mt-1 max-w-2xl text-[15px] text-cocoa-soft">{block.blurb}</p>
            <p className="mt-3 flex flex-wrap items-center gap-2 text-sm text-cocoa-soft">
              Try:
              {block.countries.map((c) => (
                <Link
                  key={c}
                  to={`/country/${slugify(c)}`}
                  className="rounded-full bg-paper/80 px-3 py-1 font-medium text-cocoa transition-colors hover:bg-blush"
                >
                  {c}
                </Link>
              ))}
            </p>
            <ScrollRow className="mt-5">
              {block.items.map((item) => (
                <MediaCard key={item.id} item={item} className={SHELF_ITEM} />
              ))}
            </ScrollRow>
          </div>
        ))}
      </div>
    </section>
  )
}
