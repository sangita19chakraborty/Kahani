import { Link } from 'react-router-dom'
import { ArrowRight, Flame } from 'lucide-react'
import Button from '../ui/Button'
import CoverArt from '../ui/CoverArt'
import Rating from '../ui/Rating'
import { Badge } from '../ui/Chip'
import { categoryLabel } from '../../utils/catalog'

const greeting = (hour) => {
  if (hour >= 5 && hour < 12) return 'Good morning'
  if (hour >= 12 && hour < 17) return 'Good afternoon'
  if (hour >= 17 && hour < 22) return 'Good evening'
  return 'Hello, night owl'
}

/** Personalised hero: greeting, reading-goal progress and today's pick. */
export default function WelcomeSection({ name, goal, done, pick }) {
  const now = new Date()
  const firstName = name.split(' ')[0]
  const { target, label } = goal
  const left = Math.max(target - done, 0)
  const date = now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-blush/70 via-ivory to-lavender/60">
      <div className="page-container grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-cocoa-soft">{date}</p>
          <h1 className="text-balance text-5xl leading-[1.02] text-cocoa sm:text-6xl lg:text-7xl">
            {greeting(now.getHours())}, <em className="font-normal italic text-cocoa-soft">{firstName}.</em>
          </h1>
          <p className="mt-5 max-w-xl text-pretty text-lg text-cocoa-soft">
            {left > 0
              ? `You’re ${left} ${left === 1 ? 'book' : 'books'} from your goal of ${target} ${label}. `
              : `You’ve reached your goal of ${target} ${label}. `}
            Here’s what we’ve lined up across languages, tuned to your taste.
          </p>

          <div className="mt-6 max-w-md">
            <div className="mb-2 flex items-center justify-between text-sm text-cocoa-soft">
              <span className="inline-flex items-center gap-1.5"><Flame size={15} aria-hidden /> Reading goal</span>
              <span>{done} / {target}</span>
            </div>
            <div
              className="h-2.5 overflow-hidden rounded-full bg-paper/80"
              role="progressbar"
              aria-valuenow={done}
              aria-valuemin={0}
              aria-valuemax={target}
              aria-label="Reading goal progress"
            >
              <div className="h-full rounded-full bg-cocoa" style={{ width: `${Math.min((done / target) * 100, 100)}%` }} />
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Button to="/discover" size="lg" iconRight={ArrowRight}>Start exploring</Button>
            <Button to="/community" size="lg" variant="outline">Join a club</Button>
          </div>
        </div>

        {pick && (
          <Link
            to={`/discover?q=${encodeURIComponent(pick.title)}`}
            className="group mx-auto flex w-full max-w-md items-center gap-5 rounded-4xl bg-paper/80 p-5 shadow-lift backdrop-blur transition-transform duration-300 hover:-translate-y-1"
          >
            <div className="w-32 shrink-0 sm:w-40">
              <CoverArt
                kind={pick.category === 'book' ? 'book' : 'poster'}
                title={pick.title}
                creator={pick.creator}
                tone={pick.tone}
                motif={pick.motif}
                language={pick.language}
                image={pick.image}
              />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-cocoa-soft">Today’s pick</p>
              <h2 className="mt-2 text-2xl leading-tight text-cocoa">{pick.title}</h2>
              <p className="mt-1 text-sm text-cocoa-soft">{pick.creator}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                <Badge tone="lavender">{pick.language}</Badge>
                <Badge tone="sage">{pick.country}</Badge>
              </div>
              <p className="mt-3 text-xs text-cocoa-soft">
                {categoryLabel(pick.category)} · {pick.genre} · {pick.year}
              </p>
              <Rating value={pick.rating} className="mt-1" />
            </div>
          </Link>
        )}
      </div>
    </section>
  )
}
