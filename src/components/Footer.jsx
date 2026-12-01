import { NAV_ITEMS } from '../data/navigation'
import { Link } from 'react-router-dom'
import Logo from './navigation/Logo'

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-cocoa-line bg-ivory-deep/60 pb-28 pt-12 lg:pb-12">
      <div className="page-container flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
        <div className="max-w-xs">
          <Logo />
          <p className="mt-3 text-sm text-cocoa-soft">
            Books, films and dramas in every language — and the people who love them.
          </p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-8 gap-y-2 text-sm text-cocoa-soft">
          {NAV_ITEMS.map(({ label, to }) => (
            <Link key={to} to={to} className="hover:text-cocoa">{label}</Link>
          ))}
        </nav>
      </div>
    </footer>
  )
}
