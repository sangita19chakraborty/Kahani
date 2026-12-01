import { BookOpen, Film, Tv, Heart, Sparkles, Clapperboard, Popcorn, Wand2, Camera } from 'lucide-react'

/** Content categories, in display order. `id` is what catalogue items reference. */
export const CATEGORIES = [
  { id: 'book', label: 'Books', singular: 'Book', icon: BookOpen, tone: 'sage' },
  { id: 'movie', label: 'Movies', singular: 'Movie', icon: Film, tone: 'lavender' },
  { id: 'series', label: 'TV Series', singular: 'TV Series', icon: Tv, tone: 'peach' },
  { id: 'kdrama', label: 'K-Dramas', singular: 'K-Drama', icon: Heart, tone: 'blush' },
  { id: 'cdrama', label: 'C-Dramas', singular: 'C-Drama', icon: Sparkles, tone: 'butter' },
  { id: 'jdrama', label: 'J-Dramas', singular: 'J-Drama', icon: Clapperboard, tone: 'lavender' },
  { id: 'thdrama', label: 'Thai Dramas', singular: 'Thai Drama', icon: Popcorn, tone: 'peach' },
  { id: 'anime', label: 'Anime', singular: 'Anime', icon: Wand2, tone: 'blush' },
  { id: 'documentary', label: 'Documentaries', singular: 'Documentary', icon: Camera, tone: 'sage' },
]

/** Categories that are episodic TV (used for "Trending Dramas & Series"). */
export const TV_CATEGORIES = ['kdrama', 'cdrama', 'jdrama', 'thdrama', 'series']
