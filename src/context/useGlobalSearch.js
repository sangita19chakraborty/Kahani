import { useMemo } from 'react'
import { useUserData } from './UserDataContext'
import { useCommunity } from './useCommunity'
import { useEvents } from './useEvents'
import { searchAll } from '../utils/search'

/** Search across catalogue, people, clubs and events using live app data. */
export function useGlobalSearch(q, limit = Infinity) {
  const { profile } = useUserData()
  const { clubs } = useCommunity()
  const { events } = useEvents()
  return useMemo(() => searchAll(q, { profile, clubs, events }, limit), [q, profile, clubs, events, limit])
}
