import { useMemo } from 'react'
import { useUserData } from './UserDataContext'
import { MEMBERS } from '../data/members'
import { uid } from '../utils/community'
import { hashOf } from '../utils/tones'

const REPLIES = [
  'Love this — thanks for starting the conversation!',
  'Great question. I’d add one more title to the list: try something quiet and character-led.',
  'Welcome! I had the same thought last month.',
  'This made my morning. Anyone else read it in the original language?',
]
const COMMENTS = ['Beautifully put — I felt the same way about the ending.', 'This made me want to revisit it. Thank you for sharing.']
const pick = (list, seed) => list[hashOf(String(seed)) % list.length]

/**
 * DEMO ONLY: there is no backend, so when you post, publish a review or follow someone, a sample
 * member reacts a few seconds later. That's what lets you see notifications arrive. (Replace this
 * with server push — the notification shape stays the same.)
 */
export function useReactions() {
  const { actions } = useUserData()
  return useMemo(() => {
    const later = (fn, ms) => setTimeout(fn, ms)
    const member = (seed, filter = () => true) => { const pool = MEMBERS.filter(filter); return pool[hashOf(String(seed)) % pool.length] }
    return {
      afterPost(post) {
        const m = member(post.id, (x) => x.languages.includes(post.lang) || true)
        later(() => {
          const body = pick(REPLIES, post.id)
          actions.community('addComment', { postId: post.id, comment: { id: uid('cm'), memberId: m.id, lang: 'English', body, createdAt: Date.now(), translations: {} } })
          actions.notifications('add', { item: { id: uid('n'), type: 'reply', ts: Date.now(), actorId: m.id, text: 'replied to your discussion', target: post.title, snippet: `“${body}”`, link: `/community/${post.clubId}#post-${post.id}` } })
        }, 5000)
      },
      afterReview(entry) {
        const a = member(entry.id)
        const b = member(entry.id + 'b', (x) => x.id !== a.id)
        later(() => actions.notifications('add', { item: { id: uid('n'), type: 'like', ts: Date.now(), actorId: a.id, text: 'liked your review of', target: entry.content.title, link: `/journal?open=${entry.id}` } }), 4000)
        later(() => actions.notifications('add', { item: { id: uid('n'), type: 'comment', ts: Date.now(), actorId: b.id, text: 'commented on your journal entry for', target: entry.content.title, snippet: `“${pick(COMMENTS, entry.id)}”`, link: `/journal?open=${entry.id}` } }), 9000)
      },
      afterFollow(m) {
        later(() => actions.notifications('add', { item: { id: uid('n'), type: 'follow', ts: Date.now(), actorId: m.id, text: 'followed you back', link: `/u/${m.username}` } }), 5000)
      },
    }
  }, [actions])
}
