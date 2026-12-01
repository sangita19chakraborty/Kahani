import { useCallback, useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Navbar from '../components/navigation/Navbar'
import BurgerMenu from '../components/navigation/BurgerMenu'
import MobileTabBar from '../components/navigation/MobileTabBar'
import Footer from '../components/Footer'
import { useUserData } from '../context/UserDataContext'
import { storage } from '../services/storage'
import { langCode } from '../utils/language'

/** Shell shared by every page: top bar, drawer, tab bar, footer. Pages render in <Outlet />. */
export default function MainLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { pathname, hash } = useLocation()
  const closeMenu = useCallback(() => setMenuOpen(false), [])
  const { settings } = useUserData()

  // Settings → Language: tag the page with the chosen app language; Translation: default translate-to language.
  useEffect(() => { document.documentElement.lang = langCode(settings.language.app) }, [settings.language.app])
  useEffect(() => { storage.set('pref:translateTo', settings.language.translateTo) }, [settings.language.translateTo])

  // New page → start at the top and close the drawer.
  useEffect(() => {
    window.scrollTo(0, 0)
    setMenuOpen(false)
  }, [pathname])

  // Deep links like /discover#languages scroll to their section once the page has rendered.
  useEffect(() => {
    if (!hash || hash.startsWith('#post-')) return
    const t = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' }), 80)
    return () => clearTimeout(t)
  }, [pathname, hash])

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only z-50 rounded-full bg-cocoa px-4 py-2 text-ivory focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <Navbar onOpenMenu={() => setMenuOpen(true)} menuOpen={menuOpen} />
      <BurgerMenu open={menuOpen} onClose={closeMenu} />
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <MobileTabBar />
    </div>
  )
}
