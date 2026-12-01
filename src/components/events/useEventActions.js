import { useToast } from '../../context/ToastContext'
import { useEvents } from '../../context/useEvents'
import { icsFor } from '../../utils/events'

/** Save / RSVP / share / calendar handlers for one event, with friendly toasts. */
export function useEventActions(event) {
  const { actions } = useEvents()
  const toast = useToast()
  return {
    toggleSave: () => { actions('toggleSave', { id: event.id }); toast(event.saved ? 'Removed from saved events' : 'Saved to your events') },
    rsvp: () => { actions('rsvp', { id: event.id }); toast(`You’re going to “${event.title}”`) },
    cancel: () => { actions('cancelRsvp', { id: event.id }); toast('RSVP cancelled') },
    share: async () => {
      const url = `${window.location.origin}/events/${event.id}`
      try {
        if (navigator.share) { await navigator.share({ title: event.title, text: `${event.title} — ${event.venue}, ${event.city} (sample event)`, url }); return }
        await navigator.clipboard.writeText(url)
        toast('Link copied')
      } catch (e) {
        if (e?.name !== 'AbortError') toast('Couldn’t share — copy the address from your browser')
      }
    },
    calendar: () => {
      const a = document.createElement('a')
      a.href = URL.createObjectURL(new Blob([icsFor(event)], { type: 'text/calendar' }))
      a.download = `${event.id}.ics`
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 1000)
      toast('Calendar file downloaded')
    },
  }
}
