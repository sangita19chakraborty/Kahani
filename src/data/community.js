// Sample discussions (fictional). Clubs now live in data/clubs.js; posts in data/clubPosts.js.
import { SEED_CLUBS } from './clubs'

/** All sample clubs (Phase 5 moved the definitions to data/clubs.js; this export keeps older imports working). */
export const CLUBS = SEED_CLUBS

export const DISCUSSIONS = [
  { id: 'd1', club: 'Translated Fiction Circle', author: 'Mira S.', title: 'Does Keiko’s calm read differently in translation?', replies: 24, time: '2h ago', tone: 'lavender' },
  { id: 'd2', club: 'K-Drama Night In', author: 'Joon K.', title: 'Which drama made you cry on the commute?', replies: 87, time: '5h ago', tone: 'blush' },
  { id: 'd3', club: 'Bangla Sahitya Adda', author: 'Ritam D.', title: 'Best English translation of Gitanjali — thoughts?', replies: 12, time: 'Yesterday', tone: 'sage' },
]
