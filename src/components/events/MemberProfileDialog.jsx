import { Check, HeartHandshake, MapPin, Languages } from 'lucide-react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import { Badge } from '../ui/Chip'
import { Avatar } from '../cards/ProfileCard'
import { MEMBER_EXTRAS } from '../../data/memberProfiles'

/** A sample member's profile card + "I'd like to connect". (Mock data — nothing is sent anywhere.) */
export default function MemberProfileDialog({ member, event, connected, onToggle, onClose }) {
  const x = MEMBER_EXTRAS[member.id] ?? { bio: '', likes: [] }
  return (
    <Modal open onClose={onClose} size="sm" title={member.name} description={`@${member.username}`}
      footer={<><Button variant="ghost" onClick={onClose}>Close</Button>
        <Button icon={connected ? Check : HeartHandshake} variant={connected ? 'outline' : 'primary'} onClick={onToggle} data-autofocus>{connected ? 'Interest sent · undo' : 'I’d like to connect'}</Button></>}>
      <div className="flex items-center gap-4">
        <Avatar name={member.name} tone={member.tone} size="xl" />
        <div className="min-w-0 text-sm text-cocoa-soft">
          <p className="flex items-center gap-1.5"><MapPin size={14} aria-hidden /> {member.place}</p>
          <p className="mt-1 flex items-center gap-1.5"><Languages size={14} aria-hidden /> {member.languages.join(' · ')}</p>
        </div>
      </div>
      <p className="mt-5 text-pretty text-[15px] text-cocoa">{x.bio}</p>
      <ul className="mt-4 flex flex-wrap gap-2" aria-label="Interests">{x.likes.map((l) => <li key={l}><Badge tone="lavender">{l}</Badge></li>)}</ul>
      {event && <p className="mt-5 rounded-2xl bg-sage/50 px-4 py-3 text-sm text-cocoa">Also going to <strong>{event.title}</strong>.</p>}
      <p className="mt-4 text-xs text-cocoa-soft">Sample member for the demo. “I’d like to connect” is remembered on this device only — no message is sent.</p>
    </Modal>
  )
}
