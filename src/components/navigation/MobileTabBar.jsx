import { NavLink } from 'react-router-dom'
import { NAV_ITEMS } from '../../data/navigation'
import { cn } from '../../utils/cn'

/** Bottom tab bar for screens below `lg`. */
export default function MobileTabBar() {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-cocoa-line bg-ivory/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
    >
      <ul className="mx-auto flex max-w-xl items-stretch justify-between px-2">
        {NAV_ITEMS.map(({ label, to, icon: Icon, end }) => (
          <li key={to} className="flex-1">
            <NavLink to={to} end={end} className="group flex flex-col items-center gap-1 py-2.5">
              {({ isActive }) => (
                <>
                  <span
                    className={cn(
                      'grid h-8 w-14 place-items-center rounded-full transition-colors',
                      isActive ? 'bg-blush text-cocoa' : 'text-cocoa-soft group-hover:bg-ivory-deep',
                    )}
                  >
                    <Icon size={20} strokeWidth={isActive ? 2 : 1.7} aria-hidden />
                  </span>
                  <span className={cn('text-[11px] font-medium', isActive ? 'text-cocoa' : 'text-cocoa-soft')}>
                    {label}
                  </span>
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
