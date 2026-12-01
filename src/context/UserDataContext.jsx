import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef } from 'react'
import { userRepository } from '../services/userRepository'
import { applyEntryPatch } from '../utils/library'
import { CATALOG_BY_ID } from '../utils/catalog'
import { CURRENT_USER } from '../data/profile'
import { communityReducer } from '../utils/communityState'
import { eventsReducer } from '../utils/eventsState'
import { settingsReducer } from '../utils/settingsState'
import { notificationsReducer } from '../utils/notificationsState'
import { useToast } from './ToastContext'

/**
 * UserData: the signed-in user's profile, library, collections and journal.
 *
 *   const { profile, entries, collections, actions } = useUserData()
 *
 * State lives in a reducer and is persisted through `userRepository` (localStorage today,
 * an API later). Components never touch storage directly.
 */
const UserDataContext = createContext(null)

const uid = (prefix) => `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

function reducer(state, action) {
  const touch = (c) => ({ ...c, updatedAt: Date.now() })
  const mapCollection = (id, fn) => state.collections.map((c) => (c.id === id ? touch(fn(c)) : c))

  switch (action.type) {
    case 'replace':
      return action.data

    case 'profile/update':
      return { ...state, profile: { ...state.profile, ...action.patch } }

    case 'library/save': {
      const entry = applyEntryPatch(state.library[action.itemId], action.itemId, action.patch)
      return { ...state, library: { ...state.library, [action.itemId]: entry } }
    }
    case 'library/remove': {
      const { [action.itemId]: _removed, ...rest } = state.library
      return { ...state, library: rest }
    }

    case 'collection/create':
      return { ...state, collections: [action.collection, ...state.collections] }
    case 'collection/update':
      return { ...state, collections: mapCollection(action.id, (c) => ({ ...c, ...action.patch })) }
    case 'collection/delete':
      return { ...state, collections: state.collections.filter((c) => c.id !== action.id) }
    case 'collection/addItem':
      return {
        ...state,
        collections: mapCollection(action.id, (c) =>
          c.itemIds.includes(action.itemId) ? c : { ...c, itemIds: [...c.itemIds, action.itemId] },
        ),
      }
    case 'collection/removeItem':
      return {
        ...state,
        collections: mapCollection(action.id, (c) => ({ ...c, itemIds: c.itemIds.filter((i) => i !== action.itemId) })),
      }

    case 'journal/save': {
      const exists = state.journal.some((e) => e.id === action.entry.id)
      const journal = exists
        ? state.journal.map((e) => (e.id === action.entry.id ? action.entry : e))
        : [action.entry, ...state.journal]
      return { ...state, journal }
    }
    case 'journal/delete':
      return { ...state, journal: state.journal.filter((e) => e.id !== action.id) }

    case 'reset':
      return action.data

    default:
      if (action.type.startsWith('community/')) return communityReducer(state, action)
      if (action.type.startsWith('events/')) return eventsReducer(state, action)
      if (action.type.startsWith('settings/')) return settingsReducer(state, action)
      if (action.type.startsWith('notifications/')) return notificationsReducer(state, action)
      return state
  }
}

export function UserDataProvider({ children }) {
  const toast = useToast()
  const [state, dispatch] = useReducer(reducer, undefined, () => userRepository.load())
  const lastSaved = useRef(JSON.stringify(state))
  const warned = useRef(false)

  // Persist on change.
  useEffect(() => {
    const json = JSON.stringify(state)
    if (json === lastSaved.current) return
    lastSaved.current = json
    const ok = userRepository.save(state)
    if (!ok && !warned.current) {
      warned.current = true
      toast('Couldn’t save to this browser — storage may be full')
    }
  }, [state, toast])

  // Keep other open tabs in sync.
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key !== userRepository.storageKey() || !e.newValue) return
      try {
        const data = JSON.parse(e.newValue)
        lastSaved.current = e.newValue
        dispatch({ type: 'replace', data })
      } catch {
        /* ignore malformed */
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const { profile, library, collections, journal, community, events: eventsState, settings, notifications } = state

  /** Library entries joined with their catalogue item. */
  const entries = useMemo(
    () =>
      Object.values(library)
        .map((e) => ({ ...e, item: CATALOG_BY_ID[e.itemId] }))
        .filter((e) => e.item),
    [library],
  )

  const getEntry = useCallback((itemId) => library[itemId] ?? null, [library])
  const collectionsFor = useCallback((itemId) => collections.filter((c) => c.itemIds.includes(itemId)), [collections])

  /** Taste profile used by Home / Discover recommendations. Driven by the profile's favourites. */
  const interests = useMemo(() => {
    const fallback = CURRENT_USER.interests
    const counts = {}
    entries.forEach((e) => (counts[e.item.category] = (counts[e.item.category] ?? 0) + 1))
    const topCategories = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([c]) => c)
    return {
      categories: topCategories.length ? topCategories : fallback.categories,
      countries: profile.favCountries.length ? profile.favCountries : fallback.countries,
      languages: profile.favLanguages.length ? profile.favLanguages : fallback.languages,
      genres: profile.favGenres.length ? profile.favGenres : fallback.genres,
    }
  }, [entries, profile])

  const actions = useMemo(
    () => ({
      updateProfile: (patch) => dispatch({ type: 'profile/update', patch }),
      /** patch: { status?, progress?, favourite? } — see utils/library.applyEntryPatch */
      saveEntry: (itemId, patch) => dispatch({ type: 'library/save', itemId, patch }),
      removeEntry: (itemId) => dispatch({ type: 'library/remove', itemId }),
      createCollection: ({ name, description = '', visibility = 'private', tone = 'lavender', itemIds = [] }) => {
        const now = Date.now()
        const collection = { id: uid('col'), name: name.trim(), description: description.trim(), visibility, tone, itemIds, createdAt: now, updatedAt: now }
        dispatch({ type: 'collection/create', collection })
        return collection
      },
      updateCollection: (id, patch) => dispatch({ type: 'collection/update', id, patch }),
      deleteCollection: (id) => dispatch({ type: 'collection/delete', id }),
      addToCollection: (id, itemId) => dispatch({ type: 'collection/addItem', id, itemId }),
      removeFromCollection: (id, itemId) => dispatch({ type: 'collection/removeItem', id, itemId }),
      /** Insert or replace a journal entry (see utils/journal.js for the shape). */
      saveJournalEntry: (entry) => dispatch({ type: 'journal/save', entry: { ...entry, updatedAt: Date.now() } }),
      deleteJournalEntry: (id) => dispatch({ type: 'journal/delete', id }),
      /** Community: `dispatch`-style access for utils/communityState actions (join, like, post, …). */
      community: (type, payload = {}) => dispatch({ type: `community/${type}`, ...payload }),
      /** Events: toggleSave, rsvp, cancelRsvp, connect, unconnect. */
      events: (type, payload = {}) => dispatch({ type: `events/${type}`, ...payload }),
      /** Settings: ('language' | 'location' | 'privacy' | 'notifications' | 'account', patch) */
      settings: (section, patch) => dispatch({ type: 'settings/set', section, patch }),
      /** Notifications: add, read, unread, readAll, dismiss. */
      notifications: (type, payload = {}) => dispatch({ type: `notifications/${type}`, ...payload }),
      resetDemoData: () => dispatch({ type: 'reset', data: userRepository.reset() }),
    }),
    [],
  )

  const value = useMemo(
    () => ({ profile, library, entries, collections, journal, community, eventsState, settings, notifications, interests, getEntry, collectionsFor, actions }),
    [profile, library, entries, collections, journal, community, eventsState, settings, notifications, interests, getEntry, collectionsFor, actions],
  )

  return <UserDataContext.Provider value={value}>{children}</UserDataContext.Provider>
}

export function useUserData() {
  const ctx = useContext(UserDataContext)
  if (!ctx) throw new Error('useUserData must be used inside <UserDataProvider>')
  return ctx
}
