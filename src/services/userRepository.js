import { storage } from './storage'
import { getCurrentUserId } from './auth'
import { buildSeed } from '../data/seed'
import { buildJournalSeed } from '../data/journalSeed'
import { seedCommunity } from '../utils/communityState'
import { seedEvents } from '../utils/eventsState'
import { seedNotifications } from '../utils/notificationsState'
import { defaultSettings } from '../utils/settingsState'

/**
 * USER DATA REPOSITORY — the only module that knows where user data is stored.
 *
 * Document shape (versioned so it can be migrated):
 *   { version, profile, library: { [itemId]: entry }, collections: [collection], journal: [entry], community: {…} }
 *
 * Today it reads/writes localStorage. To connect a real backend, keep these three method
 * names but make them async (fetch/save to your API) and have <UserDataProvider> await
 * `load()` — it already exposes a `ready` flag for exactly that.
 */
export const DATA_VERSION = 5

/**
 * Upgrade older documents step by step so nothing the user saved is lost:
 *  v1 → v2 (Phase 4) adds the journal · v2 → v3 (Phase 5) adds community activity · v3 → v4 (Phase 6) adds saved events & RSVPs · v4 → v5 (Phase 7) adds settings, notifications, follows & saved discussions.
 */
const migrate = (saved) => {
  let doc = saved
  if (doc?.version === 1 && doc.profile) doc = { ...doc, version: 2, journal: buildJournalSeed() }
  if (doc?.version === 2 && doc.profile) doc = { ...doc, version: 3, community: seedCommunity() }
  if (doc?.version === 3 && doc.profile) doc = { ...doc, version: 4, events: seedEvents() }
  if (doc?.version === 4 && doc.profile) {
    const seed = seedCommunity()
    const c = doc.community
    doc = {
      ...doc, version: 5, settings: defaultSettings(), notifications: seedNotifications(),
      community: { ...c, following: c.following ?? [], savedPosts: c.savedPosts ?? [], posts: [...c.posts, ...seed.posts.filter((p) => !c.posts.some((x) => x.id === p.id))], comments: { ...seed.comments, ...c.comments } },
    }
  }
  return doc
}

const key = () => `userdata:${getCurrentUserId()}`

export const userRepository = {
  load() {
    let saved = storage.get(key())
    if (saved && saved.version < DATA_VERSION) {
      saved = migrate(saved)
      storage.set(key(), saved)
    }
    if (saved && saved.version === DATA_VERSION && saved.profile && Array.isArray(saved.journal) && saved.community && saved.events && saved.settings && saved.notifications) return saved
    // First run (or unknown/old version): start from the demo seed.
    const seed = buildSeed()
    storage.set(key(), seed)
    return seed
  },

  /** @returns {boolean} false if the browser refused the write (e.g. storage full). */
  save(data) {
    return storage.set(key(), data)
  },

  reset() {
    const seed = buildSeed()
    storage.set(key(), seed)
    return seed
  },

  storageKey: () => storage.keyFor(key()),
}
