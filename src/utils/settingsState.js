/**
 * App settings slice of the user document (Phase 7). One object per settings page section.
 *   language      app interface language + default translation target
 *   location      enable/disable browser geolocation, default event-discovery radius (0 = any distance)
 *   privacy       what visitors can see, who can follow / connect
 *   notifications master switch, badge, per-type toggles
 *   account       sign-in details (demo only: no real accounts yet)
 * Favourite content languages and countries of interest live on the *profile* (favLanguages /
 * favCountries) so recommendations, profile and settings all read the same data.
 */
export const NOTIFICATION_TYPES = {
  like: { label: 'Likes on your reviews', hint: 'Someone liked your review' },
  comment: { label: 'Comments on your journal', hint: 'Someone commented on a published entry' },
  follow: { label: 'New followers', hint: 'Someone followed you' },
  reply: { label: 'Replies to your discussions', hint: 'Someone replied to your post' },
  'club-post': { label: 'Posts in your clubs', hint: 'A club you joined published a new post' },
  'club-match': { label: 'Clubs that match you', hint: 'A new club fits your languages & interests' },
  event: { label: 'Events near you', hint: 'An upcoming event is happening nearby' },
  reminder: { label: 'Event reminders', hint: 'An event you RSVP’d to is coming up' },
}

export const defaultSettings = () => ({
  language: { app: 'English', translateTo: 'English' },
  location: { enabled: true, radiusKm: 25 },
  privacy: { profile: 'public', showLibrary: true, showJournal: true, showClubs: true, allowFollows: true, allowConnect: true },
  notifications: { enabled: true, badge: true, email: false, types: Object.fromEntries(Object.keys(NOTIFICATION_TYPES).map((k) => [k, true])) },
  account: { email: 'mira.sen@example.com' },
})

/** `settings/set` { section, patch } shallow-merges into one section (types merged one level deeper). */
export function settingsReducer(state, action) {
  if (action.type !== 'settings/set') return state
  const cur = state.settings[action.section] ?? {}
  const next = { ...cur, ...action.patch }
  if (action.section === 'notifications' && action.patch.types) next.types = { ...cur.types, ...action.patch.types }
  return { ...state, settings: { ...state.settings, [action.section]: next } }
}
