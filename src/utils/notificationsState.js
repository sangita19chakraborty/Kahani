/**
 * Notifications slice: { items: [stored notification], readIds: [id], dismissed: [id] }.
 * Stored items are social events (likes, follows, replies…). Club posts, nearby events, club
 * matches and reminders are *derived* from live data (see utils/notifications.js) but share the
 * same read/dismiss bookkeeping, keyed by id.
 *
 * Stored item: { id, type, ts, actorId?, text, target?, snippet?, link }
 */
const DAY = 86_400_000
const H = 3_600_000

export const emptyNotifications = () => ({ items: [], readIds: [], dismissed: [] })

/** Demo notifications for a first-time visitor (sample members reacting to the sample journal). */
export const seedNotifications = (now = Date.now()) => ({
  ...emptyNotifications(),
  items: [
    { id: 'n-seed-1', type: 'like', ts: now - 2 * H, actorId: 'm1', text: 'liked your review of', target: 'The Vegetarian', link: '/journal?open=j-seed-1' },
    { id: 'n-seed-2', type: 'comment', ts: now - 5 * H, actorId: 'm2', text: 'commented on your journal entry for', target: 'Crash Landing on You', snippet: '“That ending wrecked me too — thank you for putting it into words.”', link: '/journal?open=j-seed-2' },
    { id: 'n-seed-3', type: 'follow', ts: now - 9 * H, actorId: 'm9', text: 'started following you', link: '/u/joon.k' },
    { id: 'n-seed-4', type: 'reply', ts: now - 1 * DAY, actorId: 'm4', text: 'replied to your discussion', target: 'Which translated novel should I read next?', snippet: '“Try ‘The Vegetarian’ if you haven’t — the translation is wonderful.”', link: '/community/c1#post-seed-post-1' },
    { id: 'n-seed-5', type: 'like', ts: now - 1.5 * DAY, actorId: 'm3', text: 'liked your review of', target: 'Pather Panchali', link: '/journal?open=j-seed-3' },
    { id: 'n-seed-6', type: 'follow', ts: now - 3 * DAY, actorId: 'm10', text: 'started following you', link: '/u/ananya.r' },
    { id: 'n-seed-7', type: 'comment', ts: now - 4 * DAY, actorId: 'm6', text: 'commented on your journal entry for', target: 'Parasite', snippet: '“Great point about the staircase scenes.”', link: '/journal?open=j-seed-4' },
  ],
  readIds: ['n-seed-5', 'n-seed-6', 'n-seed-7'], // the older ones are already read
})

export function notificationsReducer(state, action) {
  const n = state.notifications
  switch (action.type) {
    case 'notifications/add':
      return n.items.some((i) => i.id === action.item.id) ? state : { ...state, notifications: { ...n, items: [action.item, ...n.items].slice(0, 200) } }
    case 'notifications/read':
      return n.readIds.includes(action.id) ? state : { ...state, notifications: { ...n, readIds: [...n.readIds, action.id] } }
    case 'notifications/unread':
      return { ...state, notifications: { ...n, readIds: n.readIds.filter((x) => x !== action.id) } }
    case 'notifications/readAll':
      return { ...state, notifications: { ...n, readIds: [...new Set([...n.readIds, ...action.ids])] } }
    case 'notifications/dismiss':
      return { ...state, notifications: { ...n, dismissed: [...new Set([...n.dismissed, action.id])] } }
    default:
      return state
  }
}
