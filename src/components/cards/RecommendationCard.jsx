import { Link } from 'react-router-dom'
import { Quote, Users } from 'lucide-react'
import { SEED_CLUBS } from '../../data/clubs'
import { TONES } from '../../utils/tones'
import { cn } from '../../utils/cn'
import CoverArt from '../ui/CoverArt'
import Rating from '../ui/Rating'
import { categoryLabel } from '../../utils/catalog'

/** A club's recommendation: tinted by the club's colour, with a quote and the title. */
export default function RecommendationCard({ rec, item, className }) {
  const club = SEED_CLUBS.find((c) => c.name === rec.club || c.id === rec.clubId)
  const tone = club?.tone ?? 'lavender'
  return (
    <article className={cn('flex h-full flex-col rounded-3xl p-5', TONES[tone].bg, className)}>
      <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-cocoa-soft">
        <Users size={13} aria-hidden />
        {club ? <Link to={`/community/${club.id}`} className="underline-offset-2 hover:underline">{rec.club}</Link> : rec.club}
      </p>
      <div className="mt-4 flex flex-1 gap-4">
        <div className="w-20 shrink-0 self-start">
          <CoverArt
            kind={item.category === 'book' ? 'book' : 'poster'}
            compact
            title={item.title}
            tone={item.tone}
            motif={item.motif}
            image={item.image}
            className="shadow-soft"
          />
        </div>
        <div className="min-w-0">
          <h3 className="line-clamp-2 text-xl leading-tight text-cocoa">{item.title}</h3>
          <p className="mt-1 text-xs text-cocoa-soft">
            {categoryLabel(item.category)} · {item.language} · {item.year}
          </p>
          <Rating value={item.rating} className="mt-1.5" />
        </div>
      </div>
      <p className="mt-4 flex gap-2 text-pretty text-[15px] text-cocoa">
        <Quote size={16} className="mt-1 shrink-0 text-cocoa-soft" aria-hidden />
        <span>{rec.note}</span>
      </p>
    </article>
  )
}
