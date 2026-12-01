import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { BellOff, CheckCheck, Inbox, Settings } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import Tabs from '../components/ui/Tabs'
import Button from '../components/ui/Button'
import EmptyState from '../components/ui/EmptyState'
import NotificationItem from '../components/notifications/NotificationItem'
import { useNotifications } from '../context/useNotifications'
import { FILTER_GROUPS, TYPE_META } from '../utils/notifications'

/** Everything, with read/unread, mark-all-read, dismiss and a shortcut to preferences. */
export default function Notifications() {
  const n = useNotifications()
  const [params, setParams] = useSearchParams()
  const tab = ['unread', ...FILTER_GROUPS.map((g) => g.toLowerCase())].includes(params.get('show')) ? params.get('show') : 'all'
  const setTab = (t) => setParams(t === 'all' ? {} : { show: t }, { replace: true })

  const shown = useMemo(() => n.items.filter((i) => (tab === 'all' ? true : tab === 'unread' ? !i.read : TYPE_META[i.type].group.toLowerCase() === tab)), [n.items, tab])
  const tabs = [{ id: 'all', label: 'All' }, { id: 'unread', label: `Unread (${n.unread})` }, ...FILTER_GROUPS.map((g) => ({ id: g.toLowerCase(), label: g }))]

  return (
    <>
      <PageHeader tone="lavender" eyebrow="Notifications" title="What’s new for you" subtitle="Likes, replies, new followers, club posts and events near you."
        action={<div className="flex flex-wrap gap-2"><Button variant="outline" icon={CheckCheck} onClick={n.markAllRead} disabled={!n.unread}>Mark all as read</Button><Button variant="ghost" icon={Settings} to="/settings/notifications">Preferences</Button></div>} />
      <div className="page-container max-w-3xl space-y-6 py-10">
        {!n.enabled && <p className="flex items-center gap-2 rounded-2xl bg-butter/50 px-4 py-3 text-sm text-cocoa"><BellOff size={16} aria-hidden /> Notifications are paused in your preferences — you won’t see a badge.</p>}
        <Tabs tabs={tabs} value={tab} onChange={setTab} className="max-w-full" />
        {shown.length ? (
          <ul className="space-y-2" aria-live="polite">
            {shown.map((i) => <NotificationItem key={i.id} n={i} onOpen={(x) => n.markRead(x.id)} onToggleRead={(x) => (x.read ? n.markUnread(x.id) : n.markRead(x.id))} onDismiss={(x) => n.dismiss(x.id)} />)}
          </ul>
        ) : (
          <EmptyState icon={Inbox} tone="lavender" title={tab === 'unread' ? 'Nothing unread' : 'Nothing here yet'} description={tab === 'unread' ? 'You’re all caught up.' : 'Join a club, publish a review or RSVP to an event and updates will show up here.'} />
        )}
        <p className="text-xs text-cocoa-soft">Demo note: people and reactions are sample data. When you post, publish a review or follow someone, a sample member responds a few seconds later so you can see notifications arrive.</p>
      </div>
    </>
  )
}
