import { Check, X, Circle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Avatar } from '../cards/ProfileCard'
import { TYPE_META } from '../../utils/notifications'
import { timeAgo } from '../../utils/community'
import { TONES } from '../../utils/tones'
import { cn } from '../../utils/cn'

/**
 * One notification row. The whole row is a link (marks it read on the way); the small buttons
 * toggle read/unread and dismiss. `compact` is the dropdown version.
 */
export default function NotificationItem({ n, onOpen, onToggleRead, onDismiss, compact = false }) {
  const meta = TYPE_META[n.type]
  const Icon = meta.icon
  return (
    <li className={cn('group relative flex gap-3 rounded-2xl p-3 transition-colors', n.read ? 'hover:bg-ivory-deep/70' : 'bg-blush/30 hover:bg-blush/50')}>
      <span className="relative shrink-0">
        {n.actor ? <Avatar name={n.actor.name} tone={n.actor.tone} size="md" /> : <span className={cn('grid h-12 w-12 place-items-center rounded-full text-cocoa', TONES[meta.tone].bg)}><Icon size={20} aria-hidden /></span>}
        {n.actor && <span className={cn('absolute -bottom-1 -right-1 grid h-6 w-6 place-items-center rounded-full border-2 border-ivory text-cocoa', TONES[meta.tone].bg)}><Icon size={11} aria-hidden /></span>}
      </span>
      <div className="min-w-0 flex-1">
        <Link to={n.link} onClick={() => onOpen(n)} className="block after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none">
          <p className={cn('text-[15px] leading-snug', n.read ? 'text-cocoa-soft' : 'text-cocoa')}>
            {n.actor && <strong className="font-semibold text-cocoa">{n.actor.name} </strong>}
            {n.text}
            {n.target && <> <strong className="font-semibold text-cocoa">{n.target}</strong></>}
          </p>
          {n.snippet && !compact && <p className="mt-1 line-clamp-2 text-sm text-cocoa-soft">{n.snippet}</p>}
          <p className="mt-1 flex items-center gap-2 text-xs text-cocoa-soft">
            {timeAgo(n.ts)}
            {!n.read && <span className="inline-flex items-center gap-1 font-medium text-cocoa"><Circle size={7} className="fill-current" aria-hidden /> New<span className="sr-only"> (unread)</span></span>}
          </p>
        </Link>
      </div>
      <div className="relative z-10 flex shrink-0 flex-col items-center gap-1 opacity-100 sm:opacity-0 sm:transition-opacity sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
        <button type="button" onClick={() => onToggleRead(n)} aria-label={n.read ? 'Mark as unread' : 'Mark as read'} title={n.read ? 'Mark as unread' : 'Mark as read'}
          className="grid h-8 w-8 place-items-center rounded-full text-cocoa-soft hover:bg-paper hover:text-cocoa">
          {n.read ? <Circle size={14} aria-hidden /> : <Check size={15} aria-hidden />}
        </button>
        {!compact && <button type="button" onClick={() => onDismiss(n)} aria-label="Dismiss notification" title="Dismiss" className="grid h-8 w-8 place-items-center rounded-full text-cocoa-soft hover:bg-paper hover:text-cocoa"><X size={15} aria-hidden /></button>}
      </div>
    </li>
  )
}
