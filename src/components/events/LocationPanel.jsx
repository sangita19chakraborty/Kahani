import { Link } from 'react-router-dom'
import { LocateFixed, MapPinned, ShieldCheck, X } from 'lucide-react'
import Button from '../ui/Button'
import Select from '../ui/Select'
import { CITIES, CITY_BY_ID } from '../../data/cities'
import { usePlace } from '../../context/PlaceContext'
import { useUserData } from '../../context/UserDataContext'
import { nearestCity, formatDistance } from '../../utils/geo'
import { cn } from '../../utils/cn'

/**
 * Where are you? Browser geolocation only after an explicit button press; otherwise (or if it's
 * blocked / unavailable / declined) pick a city by hand. Nothing is stored except the choice.
 */
export default function LocationPanel() {
  const place = usePlace()
  const { profile } = useUserData()
  const { status, point, message } = place
  const near = point && status === 'granted' ? nearestCity(point) : null
  const city = CITY_BY_ID[place.cityId]
  const profileCity = CITIES.find((c) => profile.location?.toLowerCase().startsWith(c.name.toLowerCase()))
  const picker = (
    <Select id="manual-city" label="Choose a city" value={status === 'manual' ? place.cityId : 'all'} onChange={(v) => v !== 'all' && place.chooseCity(v)}
      options={CITIES.map((c) => ({ id: c.id, label: `${c.name}, ${c.country}` }))} allLabel="Choose a city…" className="w-full sm:w-64" />
  )

  const tone = status === 'off' || status === 'denied' || status === 'error' || status === 'unavailable' ? 'bg-peach/60' : status === 'granted' || status === 'manual' ? 'bg-sage/60' : 'bg-lavender/50'
  return (
    <section aria-labelledby="loc-h" className={cn('rounded-4xl p-5 sm:p-6', tone)}>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 gap-4">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-paper text-cocoa shadow-soft"><MapPinned size={22} aria-hidden /></span>
          <div className="min-w-0">
            <h2 id="loc-h" className="font-display text-xl text-cocoa">
              {status === 'granted' ? 'Showing events near you' : status === 'manual' ? `Showing events near ${city?.name}` : status === 'locating' ? 'Finding you…' : 'Find events near you'}
            </h2>
            <p className="mt-1 text-sm text-cocoa-soft" role="status">
              {status === 'granted' && near && `Using your browser’s location (it isn’t saved). The nearest sample city is ${near.city.name}, ${formatDistance(near.km)} away${near.km > 150 ? ' — the demo only has events in a few cities, so distances may be long.' : '.'}`}
              {status === 'manual' && 'Distances are measured from the middle of that city.'}
              {status === 'locating' && 'Your browser may ask for permission — it’s your choice.'}
              {(status === 'idle') && 'We’ll only use your location if you say so. You can also pick a city or country below.'}
              {status === 'off' && <>Location access is off. <Link to="/settings/location" className="font-medium underline underline-offset-2">Turn it on in Settings</Link> — or choose a city.</>}
              {(status === 'denied' || status === 'error' || status === 'unavailable') && `${message} No problem — choose a city instead and everything still works.`}
            </p>
            {status === 'idle' && <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-cocoa-soft"><ShieldCheck size={13} aria-hidden /> Coordinates stay in your browser and are never stored.</p>}
          </div>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          {status !== 'granted' && (
            <Button icon={LocateFixed} onClick={place.locate} disabled={status === 'locating' || status === 'off'}>{status === 'locating' ? 'Locating…' : status === 'denied' ? 'Try again' : 'Use my location'}</Button>
          )}
          {picker}
          {status === 'idle' && profileCity && <Button variant="ghost" size="sm" onClick={() => place.chooseCity(profileCity.id)}>Use {profileCity.name} (from your profile)</Button>}
          {(status === 'granted' || status === 'manual') && <Button variant="ghost" size="sm" icon={X} onClick={place.clear}>Clear</Button>}
        </div>
      </div>
    </section>
  )
}
