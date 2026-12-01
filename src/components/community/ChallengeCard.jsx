import { Link } from 'react-router-dom'
import { BookOpen, Minus, Plus, Tv, Trophy } from 'lucide-react'
import Button from '../ui/Button'
import { ProgressBar } from '../ui/Inputs'
import { useCommunity } from '../../context/useCommunity'
import { useToast } from '../../context/ToastContext'
import { TONES } from '../../utils/tones'
import { cn } from '../../utils/cn'

const daysLeft = (iso) => Math.max(0, Math.ceil((new Date(`${iso}T00:00:00`) - Date.now()) / 86_400_000))

/** A reading / watching challenge: join, log progress, leave. */
export default function ChallengeCard({ challenge: ch, showClub = true, className }) {
  const { actions } = useCommunity()
  const toast = useToast()
  const Icon = ch.kind === 'reading' ? BookOpen : Tv
  const done = ch.joined && ch.progress >= ch.goal
  const unit = ch.goal === 1 ? ch.unit.replace(/s$/, '') : ch.unit
  const log = (delta) => {
    actions('progress', { id: ch.id, goal: ch.goal, delta })
    if (delta > 0 && ch.progress + 1 >= ch.goal) toast(`Challenge complete — “${ch.title}”!`)
  }
  return (
    <article className={cn('flex h-full flex-col rounded-3xl p-5', TONES[ch.club.tone].bg, className)}>
      <div className="flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-cocoa-soft">
          <Icon size={13} aria-hidden /> {ch.kind === 'reading' ? 'Reading' : 'Watching'} challenge
        </span>
        {done && <Trophy size={18} className="text-butter-deep" aria-label="Completed" />}
      </div>
      <h3 className="mt-3 text-xl leading-snug text-cocoa">{ch.title}</h3>
      <p className="mt-1 text-sm text-cocoa-soft">{ch.blurb}</p>
      {showClub && <Link to={`/community/${ch.club.id}`} className="mt-1 text-xs text-cocoa-soft underline underline-offset-2">{ch.club.name}</Link>}

      <div className="mt-4 flex-1">
        {ch.joined ? (
          <>
            <div className="mb-1.5 flex items-baseline justify-between text-sm text-cocoa">
              <span><strong className="font-display text-xl">{ch.progress}</strong> / {ch.goal} {unit}</span>
              <span className="text-xs text-cocoa-soft">{done ? 'Done!' : `${daysLeft(ch.endsOn)} days left`}</span>
            </div>
            <ProgressBar value={(ch.progress / ch.goal) * 100} label={`${ch.title} progress`} tone="bg-cocoa" />
          </>
        ) : (
          <p className="text-xs text-cocoa-soft">{ch.participants.toLocaleString()} taking part · {daysLeft(ch.endsOn)} days left</p>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {ch.joined ? (
          <>
            <Button size="sm" icon={Plus} disabled={done} onClick={() => log(1)} aria-label={`Log one ${ch.unit.replace(/s$/, '')} for ${ch.title}`}>Log one</Button>
            <Button size="sm" variant="ghost" icon={Minus} disabled={ch.progress === 0} onClick={() => log(-1)} aria-label={`Undo one for ${ch.title}`}>Undo</Button>
            <Button size="sm" variant="ghost" className="ml-auto" onClick={() => { actions('leaveChallenge', { id: ch.id }); toast('Left the challenge') }}>Leave</Button>
          </>
        ) : (
          <Button size="sm" variant="outline" onClick={() => { actions('joinChallenge', { id: ch.id }); toast('You’re in — good luck!') }}>Join challenge</Button>
        )}
      </div>
    </article>
  )
}
