/**
 * SAMPLE CLUBS (fictional communities for the prototype).
 *  kind: 'language' | 'culture' | 'interest'
 *  members: count EXCLUDING the signed-in user (the UI adds 1 when you've joined)
 *  focus: how "club recommendations" are derived from the catalogue (see utils/community.js)
 *  private: members-only — non-members see the description and can request to join
 */
export const CLUB_KINDS = [
  { id: 'language', label: 'Language clubs', singular: 'Language club', blurb: 'Read and watch in the language you love (or are learning).' },
  { id: 'culture', label: 'Country & culture', singular: 'Culture club', blurb: 'Dive into a country’s stories, cinema and traditions.' },
  { id: 'interest', label: 'Interest clubs', singular: 'Interest club', blurb: 'Genres, formats and obsessions — across every language.' },
]

const c = (id, name, kind, language, country, tone, motif, members, description, activity, focus, hosts, opts = {}) => ({
  id, name, kind, language, country, tone, motif, members, description, activity, focus, hosts, ...opts,
})

export const SEED_CLUBS = [
  // — Existing Phase 1–4 clubs (ids/names preserved) —
  c('c1', 'Translated Fiction Circle', 'interest', 'Multilingual', 'Worldwide', 'lavender', 5, 1279, 'One translated novel a month, read in good company.', 'Reading: Convenience Store Woman', { q: 'translated', category: 'book' }, ['m14', 'm13']),
  c('c2', 'K-Drama Night In', 'interest', 'Korean', 'South Korea', 'blush', 1, 3419, 'Weekly episode threads, spoiler-safe and full of snacks.', 'Watching: Our Beloved Summer', { category: 'kdrama' }, ['m9', 'm1']),
  c('c3', 'Bangla Sahitya Adda', 'language', 'Bengali', 'India · Bangladesh', 'sage', 4, 639, 'Tagore, Ray and everything in between — adda welcome.', 'Reading: Pather Panchali', { language: 'Bengali' }, ['m10', 'm8']),
  c('c4', 'Hindi Cinema Classics', 'culture', 'Hindi', 'India', 'butter', 6, 909, 'From Pyaasa to the present — a long conversation.', 'Watching: The Lunchbox', { language: 'Hindi', category: 'movie' }, ['m4', 'm12']),
  c('c5', 'Slice-of-Life Japan', 'culture', 'Japanese', 'Japan', 'peach', 0, 1104, 'Gentle novels, cosy films and the odd ramen recommendation.', 'Reading: Norwegian Wood', { country: 'Japan' }, ['m2', 'm13']),
  c('c6', 'Learn Korean Through Stories', 'language', 'Korean', 'South Korea', 'lavender', 7, 2079, 'Graded reading and drama dialogues for learners.', 'Studying: Almond, chapter 3', { language: 'Korean', category: 'book' }, ['m1', 'm14']),

  // — Language clubs —
  c('l-ko', 'Korean Language Club', 'language', 'Korean', 'South Korea', 'blush', 2, 4210, 'Read, watch and chat in Korean — beginners to native speakers, all welcome.', 'Live reading hour this week', { language: 'Korean' }, ['m1', 'm9']),
  c('l-ja', 'Japanese Readers Club', 'language', 'Japanese', 'Japan', 'peach', 3, 2630, 'From Murakami to manga: a monthly book, read in Japanese or in translation.', 'Reading: Kitchen', { language: 'Japanese', category: 'book' }, ['m2', 'm13']),
  c('l-zh', 'Mandarin Book Lovers', 'language', 'Mandarin', 'China · Taiwan', 'sage', 5, 1890, '从经典到网络文学，一起读中文书。Classic and contemporary Chinese fiction.', 'Voting: this month’s pick', { language: 'Mandarin' }, ['m3']),
  c('l-bn', 'Bengali Literature Club', 'language', 'Bengali', 'India · Bangladesh', 'butter', 4, 980, 'Poetry, novels and short stories in Bangla — from Tagore to today’s voices.', 'Reading: Gitanjali', { language: 'Bengali', category: 'book' }, ['m8', 'm10']),
  c('l-hi', 'Hindi Readers Community', 'language', 'Hindi', 'India', 'lavender', 1, 1410, 'Premchand to modern Hindi fiction. Kahaani aur chai.', 'Reading: Godaan', { language: 'Hindi', category: 'book' }, ['m4']),
  c('l-en', 'English Fiction Club', 'language', 'English', 'Worldwide', 'sage', 6, 5120, 'Novels written in English, from every corner of the world.', 'Poll: next month’s pick', { language: 'English', category: 'book' }, ['m14', 'm12']),
  c('l-th', 'Thai Drama Fans', 'language', 'Thai', 'Thailand', 'lavender', 7, 2240, 'Lakorn, series and rom-coms — weekly watch-alongs and spoiler-free threads.', 'Watching: Bad Buddy', { language: 'Thai' }, ['m7']),
  c('l-es', 'Club de Lectura en Español', 'language', 'Spanish', 'Spain · Latin America', 'blush', 0, 1730, 'Literatura y cine en español, de Rulfo a Almodóvar.', 'Reading: Pedro Páramo', { language: 'Spanish' }, ['m5']),
  c('l-fr', 'Cinéphiles Francophones', 'language', 'French', 'France · Francophone world', 'peach', 3, 1260, 'Films et livres en français — une discussion tranquille autour d’un café.', 'Watching: Amélie', { language: 'French' }, ['m6']),

  // — Country & culture clubs —
  c('k-ko', 'Korean Culture Lovers', 'culture', 'Korean', 'South Korea', 'peach', 1, 3680, 'Dramas, literature, food and festivals — everything Korean, explained with love.', 'Chuseok memories thread', { country: 'South Korea' }, ['m9', 'm1']),
  c('k-ja', 'Japanese Cinema Community', 'culture', 'Japanese', 'Japan', 'lavender', 6, 2050, 'Ozu to Miyazaki to Hamaguchi. Screenings, essays and gentle debates.', 'Screening: Tokyo Story', { country: 'Japan', category: 'movie' }, ['m2', 'm13']),
  c('k-in', 'Indian Literature Club', 'culture', 'Multilingual', 'India', 'sage', 4, 1560, 'Writing from across India, in every language and translation.', 'Reading: Interpreter of Maladies', { country: 'India', category: 'book' }, ['m12', 'm10']),
  c('k-tr', 'Turkish Drama Enthusiasts', 'culture', 'Turkish', 'Türkiye', 'butter', 2, 1980, 'Dizi nights, Istanbul stories and a lot of çay.', 'Watching: a new dizi each month', { country: 'Turkey' }, ['m11']),
  c('k-intl', 'International Film Lovers', 'culture', 'Multilingual', 'Worldwide', 'blush', 3, 3350, 'One country’s film every week. Subtitles on, curiosity higher.', 'Tonight: world cinema', { category: 'movie' }, ['m5', 'm6']),

  // — Interest clubs —
  c('i-rom', 'Romance Readers', 'interest', 'Multilingual', 'Worldwide', 'blush', 5, 4470, 'Slow burns, second chances and happily-ever-afters, in any language.', 'Poll: comfort reread', { q: 'romance', category: 'book' }, ['m12']),
  c('i-myst', 'Mystery & Thriller Club', 'interest', 'Multilingual', 'Worldwide', 'lavender', 2, 2840, 'Whodunits, noir and page-turners from around the world.', 'Reading: a Nordic noir', { q: 'thriller' }, ['m14']),
  c('i-fant', 'Fantasy Book Lovers', 'interest', 'English', 'Worldwide', 'sage', 1, 3120, 'Dragons, portals and mythologies — from epics to cosy fantasy.', 'Reading: a cosy fantasy', { q: 'fantasy', category: 'book' }, ['m14']),
  c('i-anime', 'Anime Community', 'interest', 'Japanese', 'Japan', 'peach', 7, 6240, 'Classics and new seasons, soundtracks and sakuga. Subs and dubs both welcome.', 'Ghibli marathon night', { category: 'anime' }, ['m13', 'm2']),
  c('i-cinema', 'International Cinema Club', 'interest', 'Multilingual', 'Worldwide', 'butter', 6, 2210, 'Festival favourites and hidden gems, with a shared watchlist and monthly themes.', 'Theme: stories of home', { category: 'movie' }, ['m6', 'm3']),
  c('i-trans', 'Translators’ Reading Room', 'interest', 'Multilingual', 'Worldwide', 'lavender', 4, 312, 'A members-only room for translators and bilingual readers to compare notes on how books travel between languages.', 'Members only', { q: 'translated' }, ['m2', 'm5'], { private: true }),
]

export const CLUB_BY_ID = Object.fromEntries(SEED_CLUBS.map((x) => [x.id, x]))
