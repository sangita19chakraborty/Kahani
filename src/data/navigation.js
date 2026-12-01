import {
  House,
  Compass,
  Users,
  NotebookPen,
  CalendarDays,
  BookMarked,
  LayoutGrid,
  CalendarCheck,
  Settings,
  Bell,
  UserRound,
  BookOpen,
  Tv,
  Heart,
  Bookmark,
  Languages,
  MapPin,
  Globe,
  ShieldCheck,
} from 'lucide-react'

/** Primary navigation — shown in the top bar (desktop) and the tab bar (mobile). */
export const NAV_ITEMS = [
  { label: 'Home', to: '/', icon: House, end: true },
  { label: 'Discover', to: '/discover', icon: Compass },
  { label: 'Community', to: '/community', icon: Users },
  { label: 'Journal', to: '/journal', icon: NotebookPen },
  { label: 'Events', to: '/events', icon: CalendarDays },
]

/**
 * Burger menu — every personal, community, explore and settings destination, grouped.
 * `count` names a live number the menu shows next to the link (see BurgerMenu).
 * `match` (optional) is the path+query that marks the link as "current".
 */
export const BURGER_SECTIONS = [
  {
    title: 'Personal Space',
    items: [
      { label: 'My Profile', icon: UserRound, to: '/profile', description: 'Your public face' },
      { label: 'My Journal', icon: NotebookPen, to: '/journal', description: 'Reviews, diary pages & drafts' },
      { label: 'My Library', icon: BookMarked, to: '/library', description: 'Everything you’re reading & watching' },
      { label: 'My Reading List', icon: BookOpen, to: '/profile?tab=reading', description: 'Books to read next', count: 'reading' },
      { label: 'My Watchlist', icon: Tv, to: '/profile?tab=watch', description: 'Films & dramas lined up', count: 'watch' },
      { label: 'My Collections', icon: LayoutGrid, to: '/collections', description: 'Your aesthetic boards', count: 'collections' },
    ],
  },
  {
    title: 'Community',
    items: [
      { label: 'Community Clubs', icon: Users, to: '/community', description: 'Language, culture & interest clubs' },
      { label: 'Joined Clubs', icon: Heart, to: '/community?show=mine', description: 'Clubs you belong to', count: 'clubs' },
      { label: 'Saved Discussions', icon: Bookmark, to: '/community/saved', description: 'Posts you bookmarked', count: 'savedPosts' },
    ],
  },
  {
    title: 'Explore',
    items: [
      { label: 'Discover Languages', icon: Languages, to: '/discover#languages', description: 'Read & watch in the original' },
      { label: 'Nearby Events', icon: MapPin, to: '/events', description: 'Meetups, screenings & fairs' },
      { label: 'Saved Events', icon: CalendarCheck, to: '/events?tab=saved', description: 'Ones you’re keen on', count: 'savedEvents' },
      { label: 'Upcoming Events', icon: CalendarDays, to: '/events?tab=going', description: 'Your RSVPs', count: 'going' },
    ],
  },
  {
    title: 'Settings',
    items: [
      { label: 'Account Settings', icon: Settings, to: '/settings/account', description: 'Name, email & your data' },
      { label: 'Preferred Language', icon: Globe, to: '/settings/language', description: 'App language, favourites & countries' },
      { label: 'Translation Preferences', icon: Languages, to: '/settings/translation', description: 'What translations are shown in' },
      { label: 'Location Preferences', icon: Compass, to: '/settings/location', description: 'City, radius & location access' },
      { label: 'Privacy Settings', icon: ShieldCheck, to: '/settings/privacy', description: 'Who sees what' },
      { label: 'Notification Settings', icon: Bell, to: '/settings/notifications', description: 'What we tell you about' },
    ],
  },
]
