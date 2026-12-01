import { useMemo } from 'react'
import { useUserData } from './UserDataContext'
import { usePlace } from './PlaceContext'
import { buildEvents } from '../data/eventsSeed'
import { distanceKm } from '../utils/geo'

/** Sample events + the user's saves/RSVPs + distance from their chosen place. */
export function useEvents() {
  const { eventsState, actions, profile } = useUserData()
  const place = usePlace()

  const model = useMemo(() => {
    const now = Date.now()
    const events = buildEvents().filter((e) => e.end.getTime() > now).map((e) => {
      const going = eventsState.rsvps.includes(e.id)
      const goingCount = e.attending + (going ? 1 : 0)
      return {
        ...e, going, goingCount,
        saved: eventsState.saved.includes(e.id),
        full: e.capacity != null && !going && goingCount >= e.capacity,
        distanceKm: place.point ? distanceKm(place.point, e) : null,
      }
    })
    const byId = Object.fromEntries(events.map((e) => [e.id, e]))
    return {
      events, byId,
      saved: events.filter((e) => e.saved),
      goingTo: events.filter((e) => e.going),
    }
  }, [eventsState, place.point])

  return { ...model, connect: eventsState.connect, profile, actions: actions.events, place }
}
