# Kahani — Phase 1: Foundation & Design System

Multilingual book, film and drama discovery community. React + Vite + Tailwind CSS 3 + React Router + Lucide.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build
```

## Structure

```
src/
  components/
    ui/           Button, Chip/Badge, SectionHeading, EmptyState, Rating, Tabs, Shelf, CoverArt
    cards/        ContentCard (base) → BookCard, ScreenCard, MediaCard; ProfileCard, ClubCard, EventCard
    navigation/   Navbar, BurgerMenu, MobileTabBar, SearchBar, Logo
    filters/      FilterBar
  layouts/        MainLayout (navbar + drawer + tab bar + footer + <Outlet/>)
  pages/          Home, Discover, Community, Journal, Events, Profile, NotFound
  data/           books, screen, community, events, profile, navigation  (sample data)
  utils/          cn, tones, catalog (filter/search logic)
```

## Design tokens (tailwind.config.js)

ivory `#FAF8F2` · blush `#F2DCE1` · lavender `#E9E3F4` · sage `#DDE8D9` · peach `#F6E0D0` · butter `#F7EDC9` · cocoa `#51463F`
Each pastel has a `-deep` shade. Fonts: Fraunces (display) + DM Sans (body).

## Extending in later phases

- **New page:** add a file in `pages/`, one `<Route>` in `App.jsx`, one entry in `data/navigation.js`.
- **Burger items:** give an entry in `BURGER_ITEMS` a `to` and it becomes a live link.
- **Real data:** replace `data/*` and `utils/catalog.js`; cards take plain objects.
- **Real covers:** add an `src` branch in `ui/CoverArt.jsx`.
- **Discover filters** live in the URL (`?type=&language=&country=&q=`), shared by navbar search and home language chips.

## Phase 4 — My Journal & multilingual reviews

- **/journal** — scrapbook diary (entries grouped by month, "margins" strip of favourite scenes, filters by status/type/tag/search) plus a shelf of sample public reviews from other readers in 9 languages.
- **Review editor** (`components/journal/ReviewEditor.jsx`) — type (book/movie/series/drama/anime), catalogue search or add by hand, half-star rating, date, country/language/genre, heading, review, quote/scene, tags, up to 3 photos, 4 card templates × 5 pastel themes with live preview, draft / private / published.
- **Language detection** — `utils/language.js`, on-device heuristic (script-based; Latin-script guesses are flagged "best guess").
- **Translation** — `services/translation.js`. **No real translation API is connected.** Demo mode serves hand-written sample translations stored on the sample reviews and says so in the UI. Call `registerTranslationProvider({ name, translate })` to plug in a real service; the UI wording switches automatically.
- **Data** — journal lives in the same versioned user document (`DATA_VERSION = 2`; v1 data is migrated automatically, nothing is lost). Photos are downscaled data-URLs in localStorage — upload them to storage when a backend exists.
- **Profile** — new tabs: All journal entries, Book reviews, Movie reviews, Drama & series reviews (drama, series and anime). Type tabs and the public-view preview show published reviews only.
- **Navigation** — burger menu: My Journal, Write a review (`/journal?new=1`); completed library items have a "Write a review" button (`/journal?new=1&item=<id>`).
- Catalogue search is now accent-insensitive ("amelie" finds Amélie).

## Phase 5 — Community & language-based clubs

- **/community** — discovery: your clubs, popular, recommended (with reasons), trending discussions, upcoming activities, recently active members, challenges, and a filterable "every club" browser (language / culture / interest / mine + search + language filter). **Create a club** from here.
- **/community/:id** — club page: cover, language, country focus, member count, Join/Leave (private clubs: request to join), post composer (discussion, recommendation, poll, share a journal entry), filtered feed, activities with RSVP, challenges, club recommendations, similar clubs. Owners can delete their club.
- **Language accessibility** — every post and comment shows its original language; "Translate" reuses the Phase 4 translation service (`services/translation.js`, demo provider with sample translations; swap via `registerTranslationProvider`).
- **State** — `state.community` in the user document (DATA_VERSION 3, migrates from v1/v2). Club membership is `profile.clubIds`. Read-model: `context/useCommunity.js`.
- **Data** — fictional sample clubs/members/posts in `data/clubs.js`, `members.js`, `clubPosts.js`. Private-club join requests stay pending in this demo (no backend).
- Phase 6 hook: activities (`ACTIVITIES` in `data/clubPosts.js`) are the natural seed for Nearby Events.

## Phase 6 — Nearby events & offline community

- **/events** — discover sample events with a **List / Map** switch, a location panel, filters (distance, date, category, country, city, free/paid, search — all kept in the URL so a filtered view can be shared) and **Saved / Going** tabs. Below: **Meet People With Similar Interests**.
- **/events/:id** — event page: poster, date & time, venue, address, distance, price, description, registration link (if any), mini map, RSVP / cancel, save, share, add-to-calendar (.ics), people going, related events.
- **Location** — `context/PlaceContext.jsx`. Browser geolocation is requested **only when the user presses "Use my location"**. If it's denied, blocked or unavailable, the user picks a city (the profile city is offered as a shortcut). Only the *choice* is remembered; coordinates are never stored.
- **Map** — Leaflet + OpenStreetMap tiles (`components/events/EventMap.jsx`). The tile provider lives in one place: `config/map.js` (swap URL + attribution to use another provider; OSM's public tiles are for light/demo use).
- **Data** — `data/eventsSeed.js` holds 35 **fictional** sample events across 13 cities, 14 categories (`data/eventCategories.js`). Dates are relative to today so the demo never goes stale. Nothing is real or verified; registration links point to `example.org`. Replace `buildEvents()` with an API call (same field names) to go live.
- **State** — `state.events` { saved, rsvps, connect } in the user document (DATA_VERSION 4, migrates from v1–v3). Read-model: `context/useEvents.js`.
- **Social** — sample members (`data/members.js`, `data/memberProfiles.js`); "Connect" is remembered on-device only — nothing is sent.
- The burger menu's "Saved Events" now opens `/events?tab=saved`. Phase 7 (burger menu & notifications) can surface RSVP reminders from `state.events.rsvps`.

## Phase 7 — Burger menu, notifications & app-wide integration

**Burger menu** (`components/navigation/BurgerMenu.jsx`, content in `data/navigation.js` → `BURGER_SECTIONS`): Personal Space, Community, Explore and Settings sections with live counts, quick row (Alerts / Search / Review), focus trap, Esc to close, `aria-current`. Every link resolves to a real page.

**Notifications** (`utils/notifications.js`, `context/useNotifications.js`, `components/notifications/*`, `/notifications`): likes, comments, follows, replies, club posts, club matches, nearby events and reminders. Stored items persist in `state.notifications`; club posts / events / reminders / club matches are *derived* from live data. Unread badge, dropdown, read/unread per item, mark all read, dismiss, per-type preferences (`/settings/notifications`). Reactions from sample members to your posts/reviews/follows are **simulated** (`useReactions`) — there is no backend.

**Global search** (`utils/search.js`, `SearchBar`, `/search`): books, movies, series, dramas, people, clubs and events, with typeahead and result tabs. Discover keeps its catalogue-only search (`scope="catalog"`).

**Settings** (`/settings/:section`): account, application language, translation, location (enable, manual city, radius), privacy, notifications. Favourite languages/countries stay on the profile. App language currently sets `<html lang>` only (UI copy is English). Email digest is shown as unavailable.

**Integration**: new `/title/:id` and `/u/:username` pages; content/library cards link to titles; public profile preview (`/profile?view=public`) honours privacy settings and shows public journal reviews; Profile has an Events tab (going + saved); posts can be saved (`/community/saved`); `localStorage` data is v5 (v4 migrates automatically).

Tests: `test7.cjs` (menu links, bell, notifications, search, title/member pages, settings, migration, mobile overflow).

## Final QA & launch pass

- **Tested** (Playwright, `tests/`): 25 routes × desktop / tablet / mobile (no horizontal overflow, headings present, no broken images, no console errors), an internal-link crawl (no dead links), and flows for profile edit, library, collections, journal, translation, clubs, posts/polls, events, location, burger menu, notifications, search and settings. Persistence survives refresh; corrupted storage recovers to seed data. Run with `vite preview --port 4173` then `NODE_PATH=$(npm root -g) node -r ./tests/patch.cjs tests/test8.cjs`.
- **Fixed**: bookmark button on content cards was covered by the new title link; location "off" now shows on first load; unused imports removed; images lazy-load and decode async.
- **Performance**: routes are lazy-loaded; React and icons are separate cached chunks; Leaflet loads only with the map. Entry chunk ~140 kB (was 510 kB).
