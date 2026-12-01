import { useState } from 'react'
import { Navigate, NavLink, useParams } from 'react-router-dom'
import { Bell, Compass, Download, Globe, Languages, LocateFixed, RotateCcw, ShieldCheck, UserRound, Eye } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import Button from '../components/ui/Button'
import Select from '../components/ui/Select'
import { Field, Segmented, TextInput } from '../components/ui/Inputs'
import ConfirmDialog from '../components/library/ConfirmDialog'
import { Panel, Switch, ChipPicker } from '../components/settings/controls'
import { useUserData } from '../context/UserDataContext'
import { usePlace } from '../context/PlaceContext'
import { useToast } from '../context/ToastContext'
import { CITIES } from '../data/cities'
import { getCountries, getLanguages } from '../utils/catalog'
import { REVIEW_LANGUAGES } from '../utils/language'
import { DISTANCE_OPTIONS } from '../utils/events'
import { NOTIFICATION_TYPES } from '../utils/settingsState'
import { userRepository } from '../services/userRepository'
import { storage } from '../services/storage'
import { translationInfo } from '../services/translation'
import { uid } from '../utils/community'
import { cn } from '../utils/cn'

const SECTIONS = [
  { id: 'account', label: 'Account', icon: UserRound },
  { id: 'language', label: 'Preferred language', icon: Globe },
  { id: 'translation', label: 'Translation', icon: Languages },
  { id: 'location', label: 'Location', icon: Compass },
  { id: 'privacy', label: 'Privacy', icon: ShieldCheck },
  { id: 'notifications', label: 'Notifications', icon: Bell },
]
const LANG_OPTIONS = REVIEW_LANGUAGES.map((l) => ({ id: l.id, label: `${l.id} — ${l.native}` }))

/** /settings/:section — account · language · translation · location · privacy · notifications. */
export default function Settings() {
  const { section } = useParams()
  if (!SECTIONS.some((s) => s.id === section)) return <Navigate to="/settings/account" replace />
  const Body = { account: Account, language: LanguagePrefs, translation: Translation, location: LocationPrefs, privacy: Privacy, notifications: NotificationPrefs }[section]
  return (
    <>
      <PageHeader tone="butter" eyebrow="Settings" title="Make Kahani yours" subtitle="Language, translation, location, privacy and notifications — saved on this device." />
      <div className="page-container grid gap-8 py-10 lg:grid-cols-[15rem_minmax(0,1fr)]">
        <nav aria-label="Settings sections" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0">
          {SECTIONS.map(({ id, label, icon: Icon }) => (
            <NavLink key={id} to={`/settings/${id}`} className={({ isActive }) => cn('flex shrink-0 items-center gap-2.5 rounded-full px-4 py-2.5 text-[15px] font-medium transition-colors', isActive ? 'bg-blush text-cocoa' : 'text-cocoa-soft hover:bg-ivory-deep hover:text-cocoa')}>
              <Icon size={17} aria-hidden /> {label}
            </NavLink>
          ))}
        </nav>
        <div className="min-w-0 space-y-6"><Body /></div>
      </div>
    </>
  )
}

function Account() {
  const { profile, settings, actions } = useUserData()
  const toast = useToast()
  const [f, setF] = useState({ name: profile.name, username: profile.username, email: settings.account.email })
  const [err, setErr] = useState({})
  const [confirm, setConfirm] = useState(false)
  const set = (p) => setF((x) => ({ ...x, ...p }))
  const save = (e) => {
    e.preventDefault()
    const errs = {}
    if (f.name.trim().length < 2) errs.name = 'Enter your name.'
    if (!/^[a-z0-9._]{3,24}$/i.test(f.username.trim())) errs.username = '3–24 characters: letters, numbers, dots or underscores.'
    if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) errs.email = 'Enter a valid email address.'
    setErr(errs)
    if (Object.keys(errs).length) return
    actions.updateProfile({ name: f.name.trim(), username: f.username.trim() })
    actions.settings('account', { email: f.email.trim() })
    toast('Account updated')
  }
  const exportData = () => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([JSON.stringify(userRepository.load(), null, 2)], { type: 'application/json' }))
    a.download = 'kahani-my-data.json'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }
  return (
    <>
      <Panel title="Account" description="Your name and username appear on your profile, reviews, posts and everywhere in the app. Sign-in arrives with real accounts — for now your data lives in this browser.">
        <form onSubmit={save} className="space-y-4" noValidate>
          <Field label="Display name" error={err.name}>{(id) => <TextInput id={id} value={f.name} onChange={(e) => set({ name: e.target.value })} maxLength={60} />}</Field>
          <Field label="Username" error={err.username} hint="Shown as @username">{(id) => <TextInput id={id} value={f.username} onChange={(e) => set({ username: e.target.value })} maxLength={24} />}</Field>
          <Field label="Email" error={err.email} hint="Demo only — nothing is sent to this address.">{(id) => <TextInput id={id} type="email" value={f.email} onChange={(e) => set({ email: e.target.value })} />}</Field>
          <div className="flex flex-wrap gap-2"><Button type="submit">Save account</Button><Button variant="ghost" to="/profile">Edit full profile</Button></div>
        </form>
      </Panel>
      <Panel title="Your data" description="Everything you create — library, journal, collections, club activity and settings — is stored in this browser.">
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" icon={Download} onClick={exportData}>Download my data (JSON)</Button>
          <Button variant="ghost" icon={RotateCcw} onClick={() => setConfirm(true)}>Reset demo data</Button>
        </div>
      </Panel>
      <ConfirmDialog open={confirm} onClose={() => setConfirm(false)} title="Reset demo data?" message="This replaces everything with the original sample data — your reviews, library, club activity and settings will be lost." confirmLabel="Reset"
        onConfirm={() => { actions.resetDemoData(); setConfirm(false); toast('Demo data restored') }} />
    </>
  )
}

function LanguagePrefs() {
  const { profile, settings, actions } = useUserData()
  const toast = useToast()
  return (
    <>
      <Panel title="Application language" description="The language you’d like Kahani to speak to you.">
        <Field label="Preferred application language">
          {(id) => <Select id={id} label="Preferred application language" value={settings.language.app} onChange={(v) => { actions.settings('language', { app: v }); toast(`App language: ${v}`) }} options={LANG_OPTIONS} className="max-w-sm [&_select]:h-11" />}
        </Field>
        <p className="rounded-2xl bg-butter/50 px-4 py-3 text-sm text-cocoa">Your choice is saved and sets the page’s language tag, but Kahani’s interface text is written in English for now — translated menus and labels are on the roadmap.</p>
      </Panel>
      <Panel title="What you love" description="These drive “For you”, club recommendations and your profile.">
        <ChipPicker legend="Favourite content languages" hint="Books and screen stories in these languages are recommended first." options={getLanguages()} value={profile.favLanguages} onChange={(v) => actions.updateProfile({ favLanguages: v })} />
        <ChipPicker legend="Countries of interest" hint="We’ll surface more stories, clubs and events from these places." options={getCountries()} value={profile.favCountries} onChange={(v) => actions.updateProfile({ favCountries: v })} />
      </Panel>
    </>
  )
}

function Translation() {
  const { settings, actions } = useUserData()
  const toast = useToast()
  const info = translationInfo()
  const change = (v) => { actions.settings('language', { translateTo: v }); storage.set('pref:translateTo', v); toast(`Translations default to ${v}`) }
  return (
    <Panel title="Translation preferences" description="Reviews, posts and comments always keep their original language visible. Translations are shown on top of — never instead of — the original.">
      <Field label="Preferred translation language" hint="The Translate panel on reviews, posts and comments starts with this language.">
        {(id) => <Select id={id} label="Preferred translation language" value={settings.language.translateTo} onChange={change} options={LANG_OPTIONS} className="max-w-sm [&_select]:h-11" />}
      </Field>
      <p className="rounded-2xl bg-lavender/50 px-4 py-3 text-sm text-cocoa">
        <strong>{info.demo ? 'Sample translations.' : 'Live translation.'}</strong>{' '}
        {info.demo ? 'This demo uses hand-written sample translations for sample content; text you write yourself can’t be translated until a translation service is connected (see services/translation.js).' : `Powered by ${info.name}.`}
      </p>
    </Panel>
  )
}

function LocationPrefs() {
  const { settings, actions } = useUserData()
  const place = usePlace()
  const toast = useToast()
  const loc = settings.location
  const city = place.cityId ?? 'none'
  const status = { granted: 'Using your browser location', manual: 'Using the city you picked', locating: 'Locating…', denied: 'Browser permission was declined', error: 'We couldn’t find you', unavailable: 'Your browser can’t share a location', idle: 'No location chosen yet', off: 'Location access is off' }[place.status] ?? ''
  return (
    <>
      <Panel title="Location access" description="Used only to sort events by distance and show ones near you. Coordinates stay in your browser and are never stored.">
        <Switch checked={loc.enabled} onChange={(v) => { actions.settings('location', { enabled: v }); toast(v ? 'Location access enabled' : 'Location access turned off') }} label="Allow Kahani to use my location" hint="When off, the “Use my location” button is disabled — you can still pick a city." />
        <div className="flex flex-wrap items-center gap-3">
          <Button icon={LocateFixed} variant="outline" disabled={!loc.enabled || place.status === 'locating'} onClick={place.locate}>Use my location now</Button>
          <p className="text-sm text-cocoa-soft" role="status">{status}</p>
        </div>
      </Panel>
      <Panel title="My city" description="Choose a city by hand if you’d rather not share your location. Distances are measured from the middle of it.">
        <Field label="City">
          {(id) => <Select id={id} label="My city" value={city} onChange={(v) => { if (v === 'none') place.clear(); else { place.chooseCity(v); toast('City updated') } }} options={[{ id: 'none', label: 'Not set' }, ...CITIES.map((c) => ({ id: c.id, label: `${c.name}, ${c.country}` }))]} className="max-w-sm [&_select]:h-11" />}
        </Field>
      </Panel>
      <Panel title="Event discovery radius" description="How far away events can be and still appear as “nearby” — it pre-fills the distance filter on the Events page and decides which events trigger notifications.">
        <Field label="Preferred radius">
          {(id) => <Select id={id} label="Preferred radius" value={String(loc.radiusKm)} onChange={(v) => { actions.settings('location', { radiusKm: Number(v) }); toast('Radius saved') }} options={[...DISTANCE_OPTIONS, { id: '0', label: 'Any distance' }]} className="max-w-sm [&_select]:h-11" />}
        </Field>
        <Button variant="ghost" to="/events">See events near me</Button>
      </Panel>
    </>
  )
}

function Privacy() {
  const { settings, actions } = useUserData()
  const p = settings.privacy
  const set = (patch) => actions.settings('privacy', patch)
  return (
    <>
      <Panel title="Profile visibility" description="Choose who can see your profile page.">
        <Segmented label="Profile visibility" value={p.profile} onChange={(v) => set({ profile: v })} options={[{ id: 'public', label: 'Public' }, { id: 'private', label: 'Private' }]} />
        <p className="text-sm text-cocoa-soft">{p.profile === 'public' ? 'Anyone can view your profile and the public things below.' : 'Your profile is hidden from other people. Clubs you’re in still show your name next to your posts.'}</p>
      </Panel>
      <Panel title="What visitors can see" description="Private journal entries and private collections are never shown, whatever you choose here.">
        <div className="divide-y divide-cocoa-line">
          <Switch checked={p.showJournal} onChange={(v) => set({ showJournal: v })} label="Published journal reviews" hint="Reviews you’ve set to public." />
          <Switch checked={p.showLibrary} onChange={(v) => set({ showLibrary: v })} label="Reading list, watchlist & favourites" />
          <Switch checked={p.showClubs} onChange={(v) => set({ showClubs: v })} label="Clubs I’ve joined" />
        </div>
        <Button variant="outline" icon={Eye} to="/profile?view=public">Preview my public profile</Button>
      </Panel>
      <Panel title="Connections" description="Who can reach out to you.">
        <div className="divide-y divide-cocoa-line">
          <Switch checked={p.allowFollows} onChange={(v) => set({ allowFollows: v })} label="Let people follow me" />
          <Switch checked={p.allowConnect} onChange={(v) => set({ allowConnect: v })} label="Let event-goers express interest in connecting" />
        </div>
      </Panel>
    </>
  )
}

function NotificationPrefs() {
  const { settings, actions } = useUserData()
  const toast = useToast()
  const n = settings.notifications
  const test = () => {
    actions.notifications('add', { item: { id: uid('n'), type: 'like', ts: Date.now(), actorId: 'm13', text: 'liked your review of', target: 'Your Name', link: '/journal' } })
    toast('Sample notification sent')
  }
  return (
    <>
      <Panel title="Notifications" description="Choose what Kahani tells you about. Turning a type off hides it everywhere — the bell, the badge and the notifications page.">
        <div className="divide-y divide-cocoa-line">
          <Switch checked={n.enabled} onChange={(v) => actions.settings('notifications', { enabled: v })} label="Show notifications" hint="Turn off to pause the badge and alerts." />
          <Switch checked={n.badge} disabled={!n.enabled} onChange={(v) => actions.settings('notifications', { badge: v })} label="Unread badge on the bell" />
          <Switch checked={false} disabled onChange={() => {}} label="Email me a weekly digest" hint="Needs a server — not available in this demo." />
        </div>
      </Panel>
      <Panel title="What to notify me about">
        <div className="divide-y divide-cocoa-line">
          {Object.entries(NOTIFICATION_TYPES).map(([k, t]) => (
            <Switch key={k} checked={n.types[k] !== false} disabled={!n.enabled} onChange={(v) => actions.settings('notifications', { types: { [k]: v } })} label={t.label} hint={t.hint} />
          ))}
        </div>
        <div className="flex flex-wrap gap-2"><Button variant="outline" onClick={test}>Send me a sample notification</Button><Button variant="ghost" to="/notifications">Open notifications</Button></div>
      </Panel>
    </>
  )
}
