import { NavLink, Link } from 'react-router-dom'
import { Menu, UserRound } from 'lucide-react'
import { NAV_ITEMS } from '../../data/navigation'
import { cn } from '../../utils/cn'
import Logo from './Logo'
import SearchBar from './SearchBar'
import NotificationBell from '../notifications/NotificationBell'
import { useUserData } from '../../context/UserDataContext'

const iconButton =
  'grid h-11 w-11 shrink-0 place-items-center rounded-full border border-cocoa-line bg-paper text-cocoa transition-colors hover:bg-blush'

/** Sticky top bar. Main links are desktop-only; mobile uses <MobileTabBar />. */
export default function Navbar({ onOpenMenu, menuOpen }) {
  const { profile } = useUserData()
  return (
    <header className="sticky top-0 z-40 border-b border-cocoa-line bg-ivory/85 backdrop-blur-md">
      <div className="page-container">
        <div className="flex h-[72px] items-center gap-4 lg:gap-8">
          <Logo />

          <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
            {NAV_ITEMS.map(({ label, to, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  cn(
                    'rounded-full px-4 py-2 text-[15px] font-medium transition-colors',
                    isActive ? 'bg-blush text-cocoa' : 'text-cocoa-soft hover:bg-ivory-deep hover:text-cocoa',
                  )
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>

          <SearchBar className="ml-auto hidden max-w-md flex-1 md:block" />

          <div className="ml-auto flex items-center gap-2 md:ml-0">
            <NotificationBell />
            <Link to="/profile" aria-label="Your profile" className={cn(iconButton, 'overflow-hidden')}>
              {profile.avatar ? (
                <img src={profile.avatar} alt="" className="h-full w-full object-cover" />
              ) : (
                <UserRound size={19} strokeWidth={1.7} aria-hidden />
              )}
            </Link>
            <button
              type="button"
              onClick={onOpenMenu}
              aria-label="Open menu"
              aria-expanded={menuOpen}
              aria-haspopup="dialog"
              className={iconButton}
            >
              <Menu size={20} strokeWidth={1.7} aria-hidden />
            </button>
          </div>
        </div>

        {/* Mobile search row */}
        <div className="pb-3 md:hidden">
          <SearchBar />
        </div>
      </div>
    </header>
  )
}
