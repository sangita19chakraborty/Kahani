import { useMemo, useCallback } from 'react'
import { useUserData } from './UserDataContext'
import { useCommunity } from './useCommunity'
import { useEvents } from './useEvents'
import { usePlace } from './PlaceContext'
import { buildNotifications } from '../utils/notifications'

/** The notification centre: list, unread count (for the badge) and read / dismiss actions. */
export function useNotifications() {
  const { notifications, settings, profile, actions } = useUserData()
  const { clubs, posts } = useCommunity()
  const { events } = useEvents()
  const place = usePlace()

  const items = useMemo(
    () => buildNotifications({ stored: notifications.items, readIds: notifications.readIds, dismissed: notifications.dismissed, settings, profile, clubs, posts, events, place }),
    [notifications, settings, profile, clubs, posts, events, place],
  )
  const unread = items.filter((n) => !n.read).length
  const prefs = settings.notifications

  return {
    items, unread,
    badge: prefs.enabled && prefs.badge ? unread : 0,
    enabled: prefs.enabled,
    markRead: useCallback((id) => actions.notifications('read', { id }), [actions]),
    markUnread: useCallback((id) => actions.notifications('unread', { id }), [actions]),
    dismiss: useCallback((id) => actions.notifications('dismiss', { id }), [actions]),
    markAllRead: useCallback(() => actions.notifications('readAll', { ids: items.map((n) => n.id) }), [actions, items]),
  }
}
