import { CITY_BY_ID } from './cities'

/**
 * SAMPLE EVENTS — every listing here is made up for the demo. Venues, organisers, addresses and
 * registration links are fictional; none of these events are real or verified. Dates are
 * relative to "today" so the demo never goes stale. Replace `buildEvents()` with an API call
 * to go live (keep the same field names).
 *
 * e(id, category, title, city, venue, address, [dLat, dLng], day, hour, hours, price, language, description, extra)
 *   price: null → free, otherwise a number in the city's local currency.
 */
const CURRENCY = { 'South Korea': 'KRW', Japan: 'JPY', India: 'INR', Thailand: 'THB', 'Türkiye': 'TRY', 'United Kingdom': 'GBP', France: 'EUR', Spain: 'EUR', Mexico: 'MXN', 'United States': 'USD', Canada: 'CAD' }

const e = (id, category, title, city, venue, address, off, day, hour, hours, price, language, description, extra = {}) =>
  ({ id: `ev-${id}`, category, title, city, venue, address, off, day, hour, hours, price, language, description, ...extra })

const RAW = [
  e('seoul-bookfair', 'book-fair', 'Han River Book Fair — Translated Fiction Weekend', 'seoul', 'Riverside Pavilion (sample)', '1 Reed Lane, Yeouido-dong', [0.0, -0.04], 6, 11, 8, null, 'Korean', 'Two days of independent presses, translators’ tables and swap shelves. Browse in Korean, English and Japanese, and meet the people who carry stories across languages.', { organizer: 'Sample Press Collective', attending: 412, capacity: 1500, clubId: 'c1' }),
  e('seoul-launch', 'book-launch', 'Launch night: “The Paper Lantern Year”', 'seoul', 'Anthology Books & Tea (sample)', '27 Gingko Alley, Mapo-gu', [0.01, -0.07], 3, 19, 2, 12000, 'Korean', 'A debut essay collection about reading across three languages. Includes a short reading, a Q&A and a cup of barley tea.', { organizer: 'Anthology Books (fictional)', attending: 64, capacity: 80 }),
  e('seoul-kdrama', 'kdrama', 'K-drama finale night: group watch & snacks', 'seoul', 'Cinema Loft Seongsu (sample)', '9 Brick Yard Road, Seongdong-gu', [0.02, 0.06], 1, 20, 3, 8000, 'Korean', 'Watch a fan-favourite finale on the big screen with subtitles in English, and chat about the ending afterwards. Spoiler-friendly room!', { organizer: 'K-Drama Night In', attending: 88, capacity: 120, clubId: 'c2' }),
  e('seoul-langex', 'language-exchange', 'Korean ⇄ English language exchange café', 'seoul', 'Two Tongues Café (sample)', '5 Hanok Row, Jongno-gu', [0.015, 0.0], 2, 18, 2, null, 'Korean', 'Rotating conversation pairs, a topic card per table and gentle corrections only. All levels welcome.', { organizer: 'Learn Korean Through Stories', attending: 36, capacity: 50, clubId: 'c6' }),
  e('seoul-workshop', 'writing-workshop', 'Short story workshop: write the first page', 'seoul', 'Quiet Room Studio (sample)', '18 Plum Street, Seodaemun-gu', [0.03, -0.05], 9, 14, 3, 25000, 'English', 'A hands-on session on openings: bring a notebook and a half-formed idea. Small group, friendly feedback.', { organizer: 'Sample Writers’ Table', attending: 14, capacity: 16 }),
  e('seoul-library', 'library', 'Late-night library: read-in & silent disco', 'seoul', 'Neighbourhood Library No. 3 (sample)', '2 Lantern Square, Gwangjin-gu', [-0.01, 0.1], 12, 21, 2, null, 'Korean', 'A quiet read-in followed by a very gentle, headphones-only dance. Library cards not required.', { organizer: 'Community library programme (fictional)', attending: 57 }),
  e('seoul-anime', 'anime-con', 'Seoul Anime & Manga Meet-up (small convention)', 'seoul', 'Hall B, Convention Annex (sample)', '40 Neon Avenue, Gangnam-gu', [-0.04, 0.05], 18, 10, 9, 15000, 'Japanese', 'Artist alley, cosplay contest, a trivia stage and a manga swap table. Free entry for under-12s.', { organizer: 'Anime Community', attending: 640, capacity: 2000, clubId: 'i-anime' }),
  e('seoul-intl', 'intl-meetup', 'International readers’ brunch', 'seoul', 'The Long Table (sample)', '33 Maple Court, Yongsan-gu', [-0.02, -0.02], 5, 11, 2, 18000, 'English', 'Brunch with people from a dozen countries; every table has a book to talk about. Come alone, leave with plans.', { organizer: 'Kahani community (sample)', attending: 42, capacity: 60 }),
  e('seoul-screening', 'screening', 'Indie cinema night: a Korean short-film programme', 'seoul', 'Little Reel Cinema (sample)', '7 Projector Lane, Mapo-gu', [0.0, -0.09], 7, 19, 2, 9000, 'Korean', 'Six short films followed by a conversation with local filmmakers (sample listing).', { organizer: 'Little Reel (fictional)', attending: 51, capacity: 90 }),
  e('seoul-culture', 'cultural-festival', 'Chuseok-style lantern evening (sample festival)', 'seoul', 'Palace Garden Lawn (sample)', 'Garden Gate 2, Jongno-gu', [0.04, 0.03], 24, 17, 5, null, 'Korean', 'Lantern-making, storytellers and tea tasting. A cultural-festival sample to show a longer, outdoor listing.', { organizer: 'City cultural office (fictional)', attending: 980 }),
  e('busan-lit', 'lit-festival', 'Harbour Literary Weekend', 'busan', 'Pier Hall (sample)', '3 Anchor Road, Jung-gu', [0.0, 0.02], 15, 10, 9, 20000, 'Korean', 'Readings, panels and a translators’ roundtable by the sea.', { organizer: 'Harbour Lit (fictional)', attending: 220, capacity: 600 }),
  e('busan-reading', 'reading-club', 'Busan reading club: “Almond” discussion', 'busan', 'Seabreeze Books (sample)', '12 Gull Street, Suyeong-gu', [0.03, 0.04], 4, 19, 2, null, 'Korean', 'Our monthly meeting — this month a short, gripping novel. Newcomers get a seat and a bookmark.', { organizer: 'Korean Language Club', attending: 18, capacity: 20, clubId: 'l-ko' }),
  e('tokyo-anime', 'anime-con', 'Tokyo Fan Fest (sample anime convention)', 'tokyo', 'Bay Exhibition Hall (sample)', '1 Harbour Plaza, Koto-ku', [-0.03, 0.12], 20, 10, 8, 3500, 'Japanese', 'Booths, voice-actor panels (fictional guests), a retro game corner and a doujin market.', { organizer: 'Fan Fest Committee (fictional)', attending: 1800, capacity: 6000, clubId: 'i-anime' }),
  e('tokyo-readers', 'reading-club', 'Japanese Readers Club: spring novella night', 'tokyo', 'Kissaten Pages (sample)', '8 Teacup Alley, Shinjuku', [0.01, -0.05], 3, 19, 2, 1000, 'Japanese', 'A relaxed discussion over coffee. Bring your favourite line.', { organizer: 'Japanese Readers Club', attending: 22, capacity: 25, clubId: 'l-ja' }),
  e('tokyo-cinema', 'screening', 'Classic Japanese cinema double bill', 'tokyo', 'Silver Screen Hall (sample)', '15 Marquee Street, Setagaya', [-0.05, -0.08], 8, 18, 5, 1800, 'Japanese', 'Two restored classics with English subtitles and a short introduction.', { organizer: 'Japanese Cinema Community', attending: 76, capacity: 140, clubId: 'k-ja' }),
  e('kolkata-book', 'book-fair', 'Kolkata Little-Magazine Book Fair (sample)', 'kolkata', 'College Street Courtyard (sample)', '10 Bookseller Lane, College Street', [0.0, 0.0], 10, 12, 8, null, 'Bengali', 'Little magazines, poetry pamphlets and second-hand treasures, with readings every hour.', { organizer: 'Bangla Sahitya Adda', attending: 530, clubId: 'c3' }),
  e('kolkata-author', 'author-meet', 'In conversation: a Bengali novelist meets readers', 'kolkata', 'Adda Hall (sample)', '22 Rosewater Road, Park Street', [-0.01, 0.02], 6, 17, 2, 200, 'Bengali', 'An hour of conversation, a short reading and signed copies. The author is a fictional placeholder.', { organizer: 'Bengali Literature Club', attending: 95, capacity: 120, clubId: 'l-bn' }),
  e('kolkata-film', 'screening', 'Satyajit-era film night (sample)', 'kolkata', 'Rooftop Cinema Club (sample)', '4 Terrace Row, Salt Lake', [0.04, 0.03], 13, 19, 3, 150, 'Bengali', 'An open-air screening of a classic with subtitles and chai.', { organizer: 'Bangla Sahitya Adda', attending: 64, capacity: 100, clubId: 'c3' }),
  e('mumbai-hindi', 'cultural-festival', 'Hindi Cinema & Poetry Evening', 'mumbai', 'Seaside Amphitheatre (sample)', '6 Marine Walk, Bandra', [0.03, -0.01], 11, 18, 4, 300, 'Hindi', 'Live ghazals, a film-music quiz and open-mic poetry.', { organizer: 'Hindi Readers Community', attending: 240, capacity: 400, clubId: 'l-hi' }),
  e('mumbai-lit', 'lit-festival', 'Mumbai Words Festival (sample)', 'mumbai', 'Old Fort Gardens (sample)', 'Fort Gate 1, Colaba', [-0.05, 0.0], 30, 10, 10, 500, 'English', 'Three days of conversations across Hindi, Marathi and English writing.', { organizer: 'Words Festival (fictional)', attending: 1200, capacity: 3000 }),
  e('bangkok-drama', 'kdrama', 'Thai drama fans’ screening & cosplay-lite night', 'bangkok', 'Lotus Screening Room (sample)', '11 Jasmine Soi, Sathon', [0.0, 0.01], 5, 19, 3, 250, 'Thai', 'Episode marathon, snacks and a bit of dressing up — optional.', { organizer: 'Thai Drama Fans', attending: 130, capacity: 160, clubId: 'l-th' }),
  e('bangkok-langex', 'language-exchange', 'Thai ⇄ English conversation night', 'bangkok', 'Banyan Books (sample)', '5 Banyan Soi, Ari', [0.04, 0.02], 2, 19, 2, null, 'Thai', 'Friendly pairs and a topic of the night. Beginners welcome.', { organizer: 'Kahani community (sample)', attending: 33, capacity: 40 }),
  e('istanbul-drama', 'intl-meetup', 'Turkish drama talk: tea & tulips', 'istanbul', 'Bosphorus Tea House (sample)', '9 Ferry Street, Kadıköy', [0.0, 0.05], 7, 18, 2, 150, 'Turkish', 'Chat about your favourite series over çay; subtitles-in-English table available.', { organizer: 'Turkish Drama Enthusiasts', attending: 48, capacity: 60, clubId: 'k-tr' }),
  e('istanbul-book', 'book-fair', 'Secondhand Book Bazaar', 'istanbul', 'Old Bazaar Courtyard (sample)', '2 Paper Gate, Beyazıt', [0.01, -0.03], 14, 10, 8, null, 'Turkish', 'Dozens of stalls, translated literature and a children’s corner.', { organizer: 'Bazaar Collective (fictional)', attending: 300 }),
  e('london-reading', 'reading-club', 'English Fiction Club: monthly meet', 'london', 'The Corner Bookshop (sample)', '14 Quill Street, Bloomsbury', [0.0, 0.0], 4, 19, 2, null, 'English', 'This month’s novel, plus a hand-written recommendations wall.', { organizer: 'English Fiction Club', attending: 26, capacity: 30, clubId: 'l-en' }),
  e('london-launch', 'book-launch', 'Launch: a translated novel from Seoul', 'london', 'Pageturner Hall (sample)', '3 Ink Row, Soho', [0.01, -0.02], 9, 18, 2, 8, 'English', 'A translator and a (fictional) author in conversation about bringing a novel into English.', { organizer: 'Translated Fiction Circle', attending: 70, capacity: 90, clubId: 'c1' }),
  e('london-conv', 'ent-convention', 'Entertainment Fan Weekend (sample)', 'london', 'Docklands Expo (sample)', '1 Quayside Boulevard, Canary Wharf', [-0.02, 0.1], 22, 10, 9, 25, 'English', 'Panels, a prop museum, a screenwriting stage and a boardgame hall.', { organizer: 'Fan Weekend (fictional)', attending: 2400, capacity: 5000 }),
  e('paris-cine', 'screening', 'Cinéphiles Francophones: soirée New Wave', 'paris', 'Salle Lumière (sample)', '8 Rue des Projecteurs, 5e', [0.0, 0.01], 8, 20, 3, 9, 'French', 'A classic projected in 35mm-style, then debate in the café next door.', { organizer: 'Cinéphiles Francophones', attending: 65, capacity: 80, clubId: 'l-fr' }),
  e('paris-fest', 'cultural-festival', 'Korean–French culture afternoon', 'paris', 'Maison des Cultures (sample)', '21 Rue de la Paix, 10e', [0.02, 0.03], 16, 14, 5, null, 'French', 'Tasting table, hangul calligraphy and a short film programme.', { organizer: 'Korean Culture Lovers', attending: 190, clubId: 'k-ko' }),
  e('madrid-club', 'reading-club', 'Club de Lectura en Español: noche de relatos', 'madrid', 'La Librería Azul (sample)', '12 Calle del Tintero', [0.0, 0.0], 5, 20, 2, null, 'Spanish', 'Short stories read aloud, then tapas and conversation.', { organizer: 'Club de Lectura en Español', attending: 28, capacity: 35, clubId: 'l-es' }),
  e('mexico-fair', 'book-fair', 'Feria del libro independiente (sample)', 'mexico-city', 'Plaza de las Letras (sample)', '4 Av. de los Libros, Roma Norte', [0.0, 0.01], 17, 11, 8, null, 'Spanish', 'Independent publishers, zines and live illustration.', { organizer: 'Feria independiente (fictional)', attending: 420 }),
  e('ny-workshop', 'writing-workshop', 'Flash fiction in an afternoon', 'new-york', 'Brownstone Writers’ Room (sample)', '30 Elm Court, Brooklyn', [0.0, 0.02], 6, 13, 3, 40, 'English', 'Write three tiny stories and read your favourite aloud.', { organizer: 'Writers’ Room (fictional)', attending: 11, capacity: 14 }),
  e('ny-kdrama', 'kdrama', 'K-drama brunch & watch party', 'new-york', 'Sunday Screen Café (sample)', '18 Willow Street, Queens', [0.02, 0.07], 13, 11, 3, 20, 'Korean', 'A cosy group watch with kimbap, tea and subtitles.', { organizer: 'K-Drama Night In', attending: 38, capacity: 45, clubId: 'c2' }),
  e('toronto-intl', 'intl-meetup', 'Newcomers & readers social', 'toronto', 'Lakeside Library Annex (sample)', '9 Harbour Mews, Downtown', [0.0, 0.0], 10, 18, 2, null, 'English', 'Meet readers and watchers from a dozen countries. Ice-breakers provided.', { organizer: 'Kahani community (sample)', attending: 47, capacity: 60 }),
  e('toronto-library', 'library', 'Library storytime in three languages', 'toronto', 'Maple Branch Library (sample)', '40 Maple Avenue, North York', [0.07, -0.02], 3, 11, 1, null, 'English', 'Picture-book reading in English, Korean and Hindi — for kids and curious adults.', { organizer: 'Library programme (fictional)', attending: 25 }),
]

/** Local midnight today + n days, plus an hour. */
const startOf = (day, hour) => {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  d.setDate(d.getDate() + day)
  d.setHours(hour, 0, 0, 0)
  return d
}

let cache
/** → events with real Date objects and resolved coordinates. Called once; cached. */
export function buildEvents() {
  if (cache) return cache
  cache = RAW.map((r, i) => {
    const city = CITY_BY_ID[r.city]
    const start = startOf(r.day, r.hour)
    const end = new Date(start.getTime() + r.hours * 3_600_000)
    return {
      id: r.id, title: r.title, category: r.category, language: r.language, description: r.description,
      cityId: city.id, city: city.name, country: city.country, venue: r.venue, address: `${r.address}, ${city.name}`,
      lat: city.lat + r.off[0], lng: city.lng + r.off[1],
      start, end, price: r.price == null ? null : { amount: r.price, currency: CURRENCY[city.country] ?? 'USD' },
      organizer: r.organizer, attending: r.attending, capacity: r.capacity ?? null, clubId: r.clubId ?? null,
      // Registration links are placeholders (example.org). Some events have none: "just turn up".
      registration: i % 3 === 2 ? null : `https://example.org/kahani-sample/${r.id}`,
      motif: i % 6, sample: true,
    }
  }).sort((a, b) => a.start - b.start)
  return cache
}
