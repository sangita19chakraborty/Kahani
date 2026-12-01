import { useMemo, useState } from 'react'
import { Check, HeartHandshake, UserRound } from 'lucide-react'
import Button from '../ui/Button'
import { Avatar } from '../cards/ProfileCard'
import MemberProfileDialog from './MemberProfileDialog'
import { useEvents } from '../../context/useEvents'
import { useToast } from '../../context/ToastContext'
import { attendeesFor } from '../../utils/events'

/** "Meet People With Similar Interests": sample members heading to the same event. */
export default function MeetPeople({ event }) {
  const { profile, connect, actions } = useEvents()
  const toast = useToast()
  const [open, setOpen] = useState(null)
  const people = useMemo(() => attendeesFor(event, profile, 6), [event, profile])

  const toggle = (m) => {
    if (connect[m.id]) { actions('unconnect', { memberId: m.id }); toast('Interest withdrawn') }
    else { actions('connect', { memberId: m.id, eventId: event.id }); toast(`Interest sent to ${m.name.split(' ')[0]}`) }
  }
  return (
    <>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {people.map(({ member: m, reason }) => {
          const sent = Boolean(connect[m.id])
          return (
            <li key={m.id} className="flex flex-col rounded-3xl bg-paper p-4 shadow-soft">
              <div className="flex items-center gap-3">
                <Avatar name={m.name} tone={m.tone} size="md" />
                <div className="min-w-0">
                  <p className="truncate font-medium text-cocoa">{m.name}</p>
                  <p className="truncate text-xs text-cocoa-soft">@{m.username} · {m.place}</p>
                </div>
              </div>
              <p className="mt-3 text-sm text-cocoa-soft">{reason}</p>
              <div className="mt-4 flex gap-2">
                <Button size="sm" variant="outline" icon={UserRound} onClick={() => setOpen(m)} aria-label={`View ${m.name}’s profile`}>Profile</Button>
                <Button size="sm" variant={sent ? 'soft' : 'primary'} icon={sent ? Check : HeartHandshake} aria-pressed={sent} onClick={() => toggle(m)} aria-label={`${sent ? 'Withdraw interest in' : 'Express interest in connecting with'} ${m.name}`}>{sent ? 'Interest sent' : 'Connect'}</Button>
              </div>
            </li>
          )
        })}
      </ul>
      <p className="mt-3 text-xs text-cocoa-soft">Sample members for the demo — your interest is saved on this device only.</p>
      {open && <MemberProfileDialog member={open} event={event} connected={Boolean(connect[open.id])} onToggle={() => toggle(open)} onClose={() => setOpen(null)} />}
    </>
  )
}
