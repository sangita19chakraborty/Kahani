import { Heart, MessageCircle, UserPlus, Reply, Users, Sparkles, MapPin, CalendarClock } from 'lucide-react'
import { MEMBER_BY_ID } from '../data/members'
import { recommendClubs } from './community'
import { formatDistance } from './geo'
import { hashOf } from './tones'

const DAY = 86_400_000

export const TYPE_META = {
  like: { icon: Heart, tone: 'blush', group: 'People' },
  comment: { icon: MessageCircle, tone: 'lavender', group: 'People' },
  follow: { icon: UserPlus, tone: 'sage', group: 'People' },
  reply: { icon: Reply, tone: 'lavender', group: 'Community' },
  'club-post': { icon: Users, tone: 'peach', group: 'Community' },
  'club-match': { icon: Sparkles, tone: 'butter', group: 'Community' },
  event: { icon: MapPin, tone: 'sage', group: 'Events' },
  reminder: { icon: CalendarClock, tone: 'peach', group: 'Events' },
}
export const FILTER_GROUPS = ['People', 'Community', 'Events']

const startOfToday = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime() }

/**
 * Everything the user should be told about, newest first.
 *  • stored items — social reactions (likes, follows, replies…) kept in the user document
 *  • derived items — computed from live data so they always match what's on screen:
 *      club posts in clubs you joined · events near your chosen place · clubs matching your
 *      profile · reminders for events you RSVP'd to
 * Read / dismissed state is keyed by id for both kinds.
 */
export function buildNotifications({ stored, readIds, dismissed, settings, profile, clubs, posts, events, place, now = Date.now() }) {
  const out = []
  const read = new Set(readIds)
  const off = new Set(dismissed)
  const types = settings.notifications.types

  stored.forEach((n) => out.push({ ...n, actor: n.actorId ? MEMBER_BY_ID[n.actorId] ?? null : null }))

  // A club you joined published a new post.
  posts
    .filter((p) => p.club?.joined && p.memberId !== 'me' && now - p.createdAt < 14 * DAY)
    .sort((a, b) => b.createdAt - a.createdAt).slice(0, 5)
    .forEach((p) => out.push({ id: `d-club-post-${p.id}`, type: 'club-post', ts: p.createdAt, actor: p.author, text: 'posted in', target: p.club.name, snippet: p.title || p.body.slice(0, 90), link: `/community/${p.clubId}#post-${p.id}`, derived: true }))

  // Events near you (only when the user has chosen a place) and reminders for RSVPs.
  const today = startOfToday()
  if (place.point) {
    const radius = settings.location.radiusKm || 100
    events
      .filter((e) => !e.going && e.distanceKm != null && e.distanceKm <= radius && e.start - now < 10 * DAY)
      .sort((a, b) => a.distanceKm - b.distanceKm).slice(0, 2)
      .forEach((e, i) => out.push({ id: `d-event-${e.id}`, type: 'event', ts: today - (3 + i) * 3_600_000, actor: null, text: 'is happening nearby', target: e.title, snippet: `${formatDistance(e.distanceKm)} away · ${e.venue}`, link: `/events/${e.id}`, derived: true }))
  }
  events
    .filter((e) => e.going && e.start - now < 3 * DAY)
    .forEach((e) => out.push({ id: `d-reminder-${e.id}`, type: 'reminder', ts: today - 1_000, actor: null, text: 'is coming up — you’re going:', target: e.title, snippet: e.venue, link: `/events/${e.id}`, derived: true }))

  // A new club that matches your interests.
  recommendClubs(clubs, profile, 2).forEach(({ club, reason }, i) =>
    out.push({ id: `d-club-match-${club.id}`, type: 'club-match', ts: today - (8 + i * 5 + (hashOf(club.id) % 3)) * 3_600_000, actor: null, text: 'might be your next club:', target: club.name, snippet: reason, link: `/community/${club.id}`, derived: true }))

  return out
    .filter((n) => !off.has(n.id) && types[n.type] !== false)
    .map((n) => ({ ...n, read: read.has(n.id) }))
    .sort((a, b) => b.ts - a.ts)
}
