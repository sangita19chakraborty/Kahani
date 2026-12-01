/**
 * Community slice of the user document — only what the signed-in user did or owns:
 *   createdClubs, posts (their own), comments { [postId]: [comment] }, likes [postId],
 *   votes { [postId]: optionId }, challenges { [id]: { progress, joinedAt } }, rsvps [activityId],
 *   requests [clubId]  (pending requests to join private clubs)
 * Club membership itself is `profile.clubIds` (so profile, home and community always agree).
 * Seed clubs/posts/members are static data (data/clubs.js, data/clubPosts.js).
 */
export const emptyCommunity = () => ({
  createdClubs: [],
  posts: [],
  comments: {},
  likes: [],
  votes: {},
  challenges: {},
  rsvps: [],
  requests: [],
  following: [],
  savedPosts: [],
})

export const seedCommunity = (now = Date.now()) => ({
  ...emptyCommunity(),
  challenges: { ch1: { progress: 2, joinedAt: now - 20 * 86_400_000 }, ch2: { progress: 1, joinedAt: now - 9 * 86_400_000 } },
  rsvps: ['a2'],
  // One post by the user in the Translated Fiction Circle, with a reply — so "replied to your discussion" has something to open.
  posts: [{ id: 'seed-post-1', clubId: 'c1', memberId: 'me', type: 'discussion', lang: 'English', title: 'Which translated novel should I read next?',
    body: 'I loved Almond and Convenience Store Woman. What should be next on my list — something quiet and character-led?', createdAt: now - 1.2 * 86_400_000, baseLikes: 0, translations: {}, rec: null, poll: null, entry: null, comments: [] }],
  comments: { 'seed-post-1': [{ id: 'seed-cm-1', memberId: 'm4', lang: 'English', body: 'Try ‘The Vegetarian’ if you haven’t — the translation is wonderful.', createdAt: now - 1 * 86_400_000, translations: {} }] },
})

const toggle = (list, v) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v])
const omit = (obj, k) => {
  const { [k]: _gone, ...rest } = obj
  return rest
}

/** Handles every `community/*` action on the whole user document. */
export function communityReducer(state, action) {
  const c = state.community
  const withClubs = (clubIds) => ({ ...state, profile: { ...state.profile, clubIds } })
  switch (action.type) {
    case 'community/join':
      return { ...withClubs([...new Set([...state.profile.clubIds, action.id])]), community: { ...c, requests: c.requests.filter((x) => x !== action.id) } }
    case 'community/leave':
      return withClubs(state.profile.clubIds.filter((x) => x !== action.id))
    case 'community/request':
      return { ...state, community: { ...c, requests: [...new Set([...c.requests, action.id])] } }
    case 'community/cancelRequest':
      return { ...state, community: { ...c, requests: c.requests.filter((x) => x !== action.id) } }

    case 'community/createClub':
      return {
        ...withClubs([...new Set([...state.profile.clubIds, action.club.id])]),
        community: { ...c, createdClubs: [action.club, ...c.createdClubs] },
      }
    case 'community/deleteClub': {
      const gone = new Set(c.posts.filter((p) => p.clubId === action.id).map((p) => p.id))
      return {
        ...withClubs(state.profile.clubIds.filter((x) => x !== action.id)),
        community: {
          ...c,
          createdClubs: c.createdClubs.filter((x) => x.id !== action.id),
          posts: c.posts.filter((p) => p.clubId !== action.id),
          comments: Object.fromEntries(Object.entries(c.comments).filter(([id]) => !gone.has(id))),
        },
      }
    }

    case 'community/addPost':
      return { ...state, community: { ...c, posts: [action.post, ...c.posts] } }
    case 'community/deletePost':
      return {
        ...state,
        community: {
          ...c,
          posts: c.posts.filter((p) => p.id !== action.id),
          comments: omit(c.comments, action.id),
          votes: omit(c.votes, action.id),
          likes: c.likes.filter((x) => x !== action.id),
        },
      }
    case 'community/like':
      return { ...state, community: { ...c, likes: toggle(c.likes, action.id) } }
    case 'community/vote':
      return { ...state, community: { ...c, votes: { ...c.votes, [action.postId]: action.optionId } } }
    case 'community/toggleSavePost':
      return { ...state, community: { ...c, savedPosts: toggle(c.savedPosts ?? [], action.id) } }
    case 'community/follow':
      return { ...state, community: { ...c, following: [...new Set([...(c.following ?? []), action.id])] } }
    case 'community/unfollow':
      return { ...state, community: { ...c, following: (c.following ?? []).filter((x) => x !== action.id) } }
    case 'community/addComment':
      return { ...state, community: { ...c, comments: { ...c.comments, [action.postId]: [...(c.comments[action.postId] ?? []), action.comment] } } }
    case 'community/deleteComment':
      return { ...state, community: { ...c, comments: { ...c.comments, [action.postId]: (c.comments[action.postId] ?? []).filter((x) => x.id !== action.id) } } }

    case 'community/joinChallenge':
      return { ...state, community: { ...c, challenges: { ...c.challenges, [action.id]: { progress: 0, joinedAt: Date.now() } } } }
    case 'community/leaveChallenge':
      return { ...state, community: { ...c, challenges: omit(c.challenges, action.id) } }
    case 'community/progress': {
      const cur = c.challenges[action.id]
      if (!cur) return state
      const progress = Math.max(0, Math.min(action.goal, cur.progress + action.delta))
      return { ...state, community: { ...c, challenges: { ...c.challenges, [action.id]: { ...cur, progress } } } }
    }
    case 'community/rsvp':
      return { ...state, community: { ...c, rsvps: toggle(c.rsvps, action.id) } }
    default:
      return state
  }
}
