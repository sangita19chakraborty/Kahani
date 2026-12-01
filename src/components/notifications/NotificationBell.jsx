import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Bell, BellOff, CheckCheck, Settings } from 'lucide-react'
import NotificationItem from './NotificationItem'
import { useNotifications } from '../../context/useNotifications'
import { cn } from '../../utils/cn'

/** Bell with unread badge + dropdown of the latest notifications. Closes on Esc, outside click, navigation. */
export default function NotificationBell({ className }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const btn = useRef(null)
  const { pathname } = useLocation()
  const n = useNotifications()
  const latest = n.items.slice(0, 6)

  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    if (!open) return
    const onDown = (e) => { if (!ref.current?.contains(e.target)) setOpen(false) }
    const onKey = (e) => { if (e.key === 'Escape') { setOpen(false); btn.current?.focus() } }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey) }
  }, [open])

  const label = n.badge ? `Notifications, ${n.badge} unread` : 'Notifications'
  return (
    <div ref={ref} className={cn('relative', className)}>
      <button ref={btn} type="button" onClick={() => setOpen((v) => !v)} aria-label={label} aria-expanded={open} aria-haspopup="true"
        className="relative grid h-11 w-11 shrink-0 place-items-center rounded-full border border-cocoa-line bg-paper text-cocoa transition-colors hover:bg-blush">
        {n.enabled ? <Bell size={19} strokeWidth={1.7} aria-hidden /> : <BellOff size={19} strokeWidth={1.7} aria-hidden />}
        {n.badge > 0 && <span data-testid="notification-badge" className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-cocoa px-1 text-[11px] font-semibold leading-none text-ivory">{n.badge > 9 ? '9+' : n.badge}</span>}
      </button>
      {open && (
        <div role="region" aria-label="Notifications" className="fixed inset-x-3 top-[76px] z-50 max-h-[calc(100vh-96px)] overflow-hidden rounded-3xl border border-cocoa-line bg-ivory shadow-lift sm:absolute sm:inset-x-auto sm:right-0 sm:top-[calc(100%+10px)] sm:w-[26rem]">
          <div className="flex items-center justify-between gap-2 border-b border-cocoa-line px-4 py-3">
            <h2 className="font-display text-lg text-cocoa">Notifications</h2>
            <div className="flex items-center gap-1">
              <button type="button" onClick={n.markAllRead} disabled={!n.unread} className="inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-cocoa-soft hover:bg-ivory-deep hover:text-cocoa disabled:opacity-40"><CheckCheck size={15} aria-hidden /> Mark all read</button>
              <Link to="/settings/notifications" aria-label="Notification settings" className="grid h-8 w-8 place-items-center rounded-full text-cocoa-soft hover:bg-ivory-deep hover:text-cocoa"><Settings size={16} aria-hidden /></Link>
            </div>
          </div>
          <div className="max-h-[min(30rem,calc(100vh-200px))] overflow-y-auto p-2">
            {latest.length ? (
              <ul className="space-y-1">
                {latest.map((i) => <NotificationItem key={i.id} n={i} compact onOpen={(x) => n.markRead(x.id)} onToggleRead={(x) => (x.read ? n.markUnread(x.id) : n.markRead(x.id))} onDismiss={() => {}} />)}
              </ul>
            ) : <p className="px-4 py-10 text-center text-sm text-cocoa-soft">You’re all caught up.</p>}
          </div>
          <Link to="/notifications" className="block border-t border-cocoa-line px-4 py-3 text-center text-sm font-medium text-cocoa hover:bg-ivory-deep">See all notifications</Link>
        </div>
      )}
    </div>
  )
}
