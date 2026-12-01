import { useMemo } from 'react'
import { useUserData } from './UserDataContext'
import { SEED_CLUBS } from '../data/clubs'
import { MEMBERS, MEMBER_BY_ID } from '../data/members'
import { buildCommunitySeed } from '../data/clubPosts'

let seedCache
const getSeed = () => (seedCache ??= buildCommunitySeed())

/**
 * One read-model for everything community: clubs (with join/member state), posts (with likes,
 * comments and poll results merged with the user's own activity), activities and challenges.
 * Static sample content + the signed-in user's saved activity → what the UI renders.
 */
export function useCommunity() {
  const { profile, community, actions } = useUserData()

  const model = useMemo(() => {
    const seed = getSeed()
    const joined = new Set(profile.clubIds)
    const me = { id: 'me', name: profile.name, username: profile.username, tone: profile.tone, place: profile.location, avatar: profile.avatar, you: true }
    const memberOf = (id) => (id === 'me' ? me : MEMBER_BY_ID[id])

    const clubs = [...community.createdClubs, ...SEED_CLUBS].map((c) => {
      const isJoined = joined.has(c.id)
      return { ...c, joined: isJoined, requested: community.requests.includes(c.id), memberCount: c.members + (isJoined ? 1 : 0), mine: c.ownerId === 'me', hostMembers: (c.hosts ?? []).map(memberOf).filter(Boolean) }
    })
    const clubById = Object.fromEntries(clubs.map((c) => [c.id, c]))
    const canSee = (club) => club && (!club.private || club.joined)

    const posts = [...community.posts, ...seed.posts]
      .filter((p) => clubById[p.clubId])
      .map((p) => {
        const liked = community.likes.includes(p.id)
        const mine = community.comments[p.id] ?? []
        const comments = [...(p.comments ?? []), ...mine].sort((a, b) => a.createdAt - b.createdAt).map((c) => ({ ...c, author: memberOf(c.memberId) }))
        const myVote = community.votes[p.id] ?? null
        const options = p.poll?.map((o) => ({ ...o, votes: o.votes + (myVote === o.id ? 1 : 0) }))
        return {
          ...p,
          author: memberOf(p.memberId),
          club: clubById[p.clubId],
          liked,
          likes: (p.baseLikes ?? 0) + (liked ? 1 : 0),
          comments,
          poll: options ? { options, total: options.reduce((s, o) => s + o.votes, 0), myVote } : null,
          own: community.posts.some((x) => x.id === p.id),
        }
      })
      .sort((a, b) => b.createdAt - a.createdAt)

    const now = Date.now()
    const trending = posts
      .filter((p) => canSee(p.club) && p.type !== 'journal')
      .map((p) => ({ p, score: p.likes + p.comments.length * 6 + Math.max(0, 96 - (now - p.createdAt) / 3_600_000) }))
      .sort((a, b) => b.score - a.score)
      .map((x) => x.p)

    const today = new Date().toISOString().slice(0, 10)
    const activities = seed.activities
      .filter((a) => a.date >= today && clubById[a.clubId])
      .map((a) => {
        const rsvped = community.rsvps.includes(a.id)
        return { ...a, club: clubById[a.clubId], host: memberOf(a.memberId), rsvped, going: a.going + (rsvped ? 1 : 0) }
      })
      .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time))

    const challenges = seed.challenges
      .filter((c) => clubById[c.clubId])
      .map((c) => {
        const mine = community.challenges[c.id]
        return { ...c, club: clubById[c.clubId], joined: Boolean(mine), progress: mine?.progress ?? 0, participants: c.joined + (mine ? 1 : 0) }
      })

    // Recently active members: latest post or comment per member.
    const last = {}
    posts.forEach((p) => {
      const note = (m, ts, verb) => {
        if (!m || m.you || (last[m.id] && last[m.id].ts >= ts)) return
        if (!canSee(p.club)) return
        last[m.id] = { member: m, ts, verb, club: p.club }
      }
      note(p.author, p.createdAt, 'Posted in')
      p.comments.forEach((c) => note(c.author, c.createdAt, 'Commented in'))
    })
    const activeMembers = Object.values(last).sort((a, b) => b.ts - a.ts)

    return { me, memberOf, clubs, clubById, posts, trending, activities, challenges, activeMembers, members: MEMBERS }
  }, [profile, community])

  return { ...model, actions: actions.community, communityState: community }
}
