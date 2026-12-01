import { Check, Lock, LogOut, UserPlus } from 'lucide-react'
import Button from '../ui/Button'
import { Badge } from '../ui/Chip'
import { useCommunity } from '../../context/useCommunity'
import { useToast } from '../../context/ToastContext'

/**
 * Join / leave / request-to-join for a club.
 * variant "card": compact; joined shows a "Joined" badge (leave from the club page).
 * variant "page": full buttons including Leave.
 * Private clubs use a request that stays pending (a real backend would notify the hosts).
 */
export default function JoinButton({ club, variant = 'card', className }) {
  const { actions } = useCommunity()
  const toast = useToast()
  const page = variant === 'page'
  const size = page ? 'lg' : 'sm'

  if (club.mine) return <Badge tone="butter" className={className}>Your club</Badge>

  if (club.joined) {
    return page ? (
      <Button variant="outline" size={size} icon={LogOut} className={className} onClick={() => { actions('leave', { id: club.id }); toast(`You left ${club.name}`) }}>
        Leave club
      </Button>
    ) : (
      <Badge tone="sage" icon={Check} className={className}>Joined</Badge>
    )
  }

  if (club.requested) {
    return (
      <Button variant="outline" size={size} className={className} aria-label={`Cancel request to join ${club.name}`} onClick={() => { actions('cancelRequest', { id: club.id }); toast('Request cancelled') }}>
        Requested · Cancel
      </Button>
    )
  }

  return (
    <Button
      size={size}
      icon={club.private ? Lock : UserPlus}
      className={className}
      aria-label={`${club.private ? 'Request to join' : 'Join'} ${club.name}`}
      onClick={() => {
        if (club.private) {
          actions('request', { id: club.id })
          toast('Request sent — the hosts will review it')
        } else {
          actions('join', { id: club.id })
          toast(`Welcome to ${club.name}!`)
        }
      }}
    >
      {club.private ? 'Request to join' : 'Join club'}
    </Button>
  )
}
