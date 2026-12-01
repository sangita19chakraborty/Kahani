/**
 * Events slice of the user document:
 *   saved [eventId], rsvps [eventId], connect { [memberId]: eventId }  (people they've expressed interest in)
 */
export const emptyEvents = () => ({ saved: [], rsvps: [], connect: {} })
export const seedEvents = () => ({ saved: ['ev-seoul-launch', 'ev-tokyo-cinema'], rsvps: ['ev-seoul-langex'], connect: {} })

const toggle = (list, v) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v])

export function eventsReducer(state, action) {
  const ev = state.events
  switch (action.type) {
    case 'events/toggleSave': return { ...state, events: { ...ev, saved: toggle(ev.saved, action.id) } }
    case 'events/rsvp': return { ...state, events: { ...ev, rsvps: ev.rsvps.includes(action.id) ? ev.rsvps : [...ev.rsvps, action.id] } }
    case 'events/cancelRsvp': return { ...state, events: { ...ev, rsvps: ev.rsvps.filter((x) => x !== action.id) } }
    case 'events/connect': return { ...state, events: { ...ev, connect: { ...ev.connect, [action.memberId]: action.eventId } } }
    case 'events/unconnect': {
      const { [action.memberId]: _gone, ...rest } = ev.connect
      return { ...state, events: { ...ev, connect: rest } }
    }
    default: return state
  }
}
