import { BookOpen, BookMarked, Clapperboard, Gamepad2, Globe, Landmark, Languages, Library, Mic, PartyPopper, PenLine, Ticket, Tv, Users } from 'lucide-react'

/** The 14 kinds of gathering Kahani lists. `tone` tints posters, badges and map markers. */
export const EVENT_CATEGORIES = [
  { id: 'book-fair', label: 'Book fair', icon: BookOpen, tone: 'butter' },
  { id: 'book-launch', label: 'Book launch', icon: BookMarked, tone: 'blush' },
  { id: 'author-meet', label: 'Author meet & greet', icon: Mic, tone: 'lavender' },
  { id: 'reading-club', label: 'Reading club', icon: Users, tone: 'sage' },
  { id: 'lit-festival', label: 'Literary festival', icon: Landmark, tone: 'peach' },
  { id: 'library', label: 'Library event', icon: Library, tone: 'sage' },
  { id: 'screening', label: 'Movie screening', icon: Clapperboard, tone: 'lavender' },
  { id: 'kdrama', label: 'K-drama gathering', icon: Tv, tone: 'blush' },
  { id: 'anime-con', label: 'Anime convention', icon: Gamepad2, tone: 'peach' },
  { id: 'cultural-festival', label: 'Cultural festival', icon: PartyPopper, tone: 'butter' },
  { id: 'language-exchange', label: 'Language exchange', icon: Languages, tone: 'sage' },
  { id: 'writing-workshop', label: 'Creative writing workshop', icon: PenLine, tone: 'blush' },
  { id: 'ent-convention', label: 'Entertainment convention', icon: Ticket, tone: 'lavender' },
  { id: 'intl-meetup', label: 'International meetup', icon: Globe, tone: 'peach' },
]
export const CATEGORY_BY_ID = Object.fromEntries(EVENT_CATEGORIES.map((c) => [c.id, c]))

/** Hex values of the pastel "deep" tones, for the map markers (Leaflet markers are plain HTML). */
export const TONE_HEX = { blush: '#E6BFC9', lavender: '#CFC5E8', sage: '#BBD0B4', peach: '#EBC3A6', butter: '#EBD895' }
