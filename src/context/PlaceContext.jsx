import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { storage } from '../services/storage'
import { CITY_BY_ID } from '../data/cities'
import { nearestCity } from '../utils/geo'
import { useUserData } from './UserDataContext'

const PREF = 'pref:place'
const PlaceContext = createContext(null)

/**
 * The user's chosen "where am I" for distances.
 *   status: 'idle' (nothing chosen) | 'locating' | 'granted' (browser geolocation) | 'manual' (picked a city)
 *           | 'denied' | 'unavailable' | 'error'
 * Browser geolocation is only requested when the user presses a button. We never store coordinates —
 * only the *mode* (and the city for manual picks) so the choice is remembered.
 */
export function PlaceProvider({ children }) {
  const { settings } = useUserData()
  const enabled = settings.location.enabled
  const [state, setState] = useState({ status: 'idle', point: null, cityId: null, message: '' })

  const locate = useCallback(() => {
    if (!enabled) {
      setState((s) => ({ ...s, status: s.status === 'manual' ? s.status : 'off', message: 'Location access is turned off in Settings.' }))
      return
    }
    if (!('geolocation' in navigator)) {
      setState((s) => ({ ...s, status: 'unavailable', message: 'This browser can’t share a location.' }))
      return
    }
    setState((s) => ({ ...s, status: 'locating', message: '' }))
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const point = { lat: pos.coords.latitude, lng: pos.coords.longitude }
        storage.set(PREF, { mode: 'geo' })
        setState({ status: 'granted', point, cityId: nearestCity(point).city.id, message: '' })
      },
      (err) => {
        const denied = err.code === 1
        setState((s) => ({ ...s, status: denied ? 'denied' : 'error', message: denied ? 'Location permission was declined.' : 'We couldn’t work out where you are.' }))
      },
      { enableHighAccuracy: false, timeout: 10_000, maximumAge: 5 * 60_000 },
    )
  }, [enabled])

  const chooseCity = useCallback((cityId) => {
    const city = CITY_BY_ID[cityId]
    if (!city) return
    storage.set(PREF, { mode: 'manual', cityId })
    setState({ status: 'manual', point: { lat: city.lat, lng: city.lng }, cityId, message: '' })
  }, [])

  const clear = useCallback(() => {
    storage.remove(PREF)
    setState({ status: 'idle', point: null, cityId: null, message: '' })
  }, [])

  // Turning location access off drops a browser-derived position (a manually chosen city stays).
  useEffect(() => {
    if (!enabled) setState((s) => (s.status === 'granted' || s.status === 'locating' || s.status === 'idle' || s.status === 'denied' ? { status: 'off', point: null, cityId: null, message: 'Location access is turned off in Settings.' } : s))
    else setState((s) => (s.status === 'off' ? { ...s, status: 'idle', message: '' } : s))
  }, [enabled])

  // Restore the last choice. Geolocation is re-used silently only if the browser already granted it.
  useEffect(() => {
    const pref = storage.get(PREF)
    if (pref?.mode === 'manual' && CITY_BY_ID[pref.cityId]) chooseCity(pref.cityId)
    else if (enabled && pref?.mode === 'geo' && navigator.permissions?.query) {
      navigator.permissions.query({ name: 'geolocation' }).then((p) => { if (p.state === 'granted') locate() }).catch(() => {})
    }
  }, [chooseCity, locate]) // eslint-disable-line react-hooks/exhaustive-deps

  const value = useMemo(() => ({ ...state, enabled, locate, chooseCity, clear }), [state, enabled, locate, chooseCity, clear])
  return <PlaceContext.Provider value={value}>{children}</PlaceContext.Provider>
}

export const usePlace = () => useContext(PlaceContext)
