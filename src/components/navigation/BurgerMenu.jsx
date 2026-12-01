import { useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Bell, PenLine, Search, X } from 'lucide-react'
import { BURGER_SECTIONS } from '../../data/navigation'
import { useUserData } from '../../context/UserDataContext'
import { useNotifications } from '../../context/useNotifications'
import { useEvents } from '../../context/useEvents'
import { kindOf } from '../../utils/library'
import { Avatar } from '../cards/ProfileCard'
import { cn } from '../../utils/cn'

const FOCUSABLE = 'a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])'

/**
 * Slide-in drawer — the same on desktop and mobile. Four sections (Personal Space, Community,
 * Explore, Settings) with live counts. Closes on Esc, overlay click or navigation; traps focus
 * while open and hands focus back to the burger button.
 */
export default function BurgerMenu({ open, onClose }) {
  const panel = useRef(null)
  const { profile, entries, collections, community } = useUserData()
  const { badge } = useNotifications()
  const { saved, goingTo } = useEvents()
  const { pathname, search, hash } = useLocation()
  const here = `${pathname}${search}${hash}`

  useEffect(() => {
    if (!open) return
    const opener = document.activeElement
    const onKey = (e) => {
      if (e.key === 'Escape') return onClose()
      if (e.key !== 'Tab' || !panel.current) return
      const els = [...panel.current.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null)
      if (!els.length) return
      const first = els[0], last = els[els.length - 1]
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    panel.current?.querySelector('[data-autofocus]')?.focus()
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
      if (opener instanceof HTMLElement) opener.focus()
    }
  }, [open, onClose])

  if (!open) return null

  const counts = {
    reading: entries.filter((e) => kindOf(e.item) === 'reading').length,
    watch: entries.filter((e) => kindOf(e.item) === 'watching').length,
    collections: collections.length,
    clubs: profile.clubIds.length,
    savedPosts: (community.savedPosts ?? []).length,
    savedEvents: saved.length,
    going: goingTo.length,
  }

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Menu">
      <div className="absolute inset-0 animate-fade-in bg-cocoa/30 backdrop-blur-[2px]" onClick={onClose} aria-hidden />
      <aside ref={panel} className="absolute right-0 top-0 flex h-full w-[90%] max-w-sm animate-slide-in flex-col bg-ivory shadow-lift">
        <div className="flex items-center justify-between px-6 pb-2 pt-5">
          <p className="font-display text-xl text-cocoa">Menu</p>
          <button type="button" onClick={onClose} data-autofocus aria-label="Close menu" className="grid h-11 w-11 place-items-center rounded-full border border-cocoa-line bg-paper text-cocoa hover:bg-blush"><X size={19} aria-hidden /></button>
        </div>

        <Link to="/profile" onClick={onClose} className="mx-4 mt-3 flex items-center gap-3 rounded-3xl bg-blush/60 p-4 transition-colors hover:bg-blush">
          <Avatar name={profile.name} tone={profile.tone} image={profile.avatar} />
          <div className="min-w-0">
            <p className="truncate font-semibold text-cocoa">{profile.name}</p>
            <p className="truncate text-sm text-cocoa-soft">@{profile.username} · {profile.location}</p>
          </div>
        </Link>

        <div className="mx-4 mt-3 grid grid-cols-3 gap-2">
          <Quick to="/notifications" icon={Bell} label="Alerts" badge={badge} onClose={onClose} />
          <Quick to="/search" icon={Search} label="Search" onClose={onClose} />
          <Quick to="/journal?new=1" icon={PenLine} label="Review" onClose={onClose} />
        </div>

        <nav aria-label="Menu" className="mt-3 flex-1 overflow-y-auto px-4 pb-6">
          {BURGER_SECTIONS.map((sec) => (
            <section key={sec.title} aria-labelledby={`bm-${sec.title}`} className="mt-4">
              <h2 id={`bm-${sec.title}`} className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-cocoa-soft">{sec.title}</h2>
              <ul>
                {sec.items.map(({ label, to, icon: Icon, description, count }) => {
                  const current = here === to || (!to.includes('?') && !to.includes('#') && pathname === to && !search)
                  const n = count ? counts[count] : null
                  return (
                    <li key={label}>
                      <Link to={to} onClick={onClose} aria-current={current ? 'page' : undefined}
                        className={cn('flex items-center gap-3 rounded-2xl px-3 py-2 transition-colors', current ? 'bg-blush/60' : 'hover:bg-ivory-deep')}>
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-lavender text-cocoa"><Icon size={17} strokeWidth={1.7} aria-hidden /></span>
                        <span className="min-w-0 flex-1"><span className="block text-[15px] font-medium text-cocoa">{label}</span><span className="block truncate text-xs text-cocoa-soft">{description}</span></span>
                        {n != null && n > 0 && <span className="rounded-full bg-paper px-2 py-0.5 text-xs font-medium text-cocoa-soft">{n}</span>}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </section>
          ))}
        </nav>
        <p className="border-t border-cocoa-line px-6 py-4 text-xs text-cocoa-soft">Kahani · stories in every language</p>
      </aside>
    </div>
  )
}

function Quick({ to, icon: Icon, label, badge, onClose }) {
  return (
    <Link to={to} onClick={onClose} className="relative flex flex-col items-center gap-1 rounded-2xl bg-paper py-3 text-sm font-medium text-cocoa shadow-soft hover:bg-blush/50">
      <Icon size={18} strokeWidth={1.7} aria-hidden />{label}
      {badge > 0 && <span className="absolute right-3 top-2 grid h-5 min-w-5 place-items-center rounded-full bg-cocoa px-1 text-[11px] font-semibold text-ivory">{badge > 9 ? '9+' : badge}</span>}
    </Link>
  )
}
