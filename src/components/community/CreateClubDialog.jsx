import { useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Globe, ImagePlus, Lock, Trash2 } from 'lucide-react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import ClubCover from './ClubCover'
import { Field, Segmented, TextArea, TextInput, inputClass } from '../ui/Inputs'
import { useCommunity } from '../../context/useCommunity'
import { useToast } from '../../context/ToastContext'
import { CLUB_KINDS, SEED_CLUBS } from '../../data/clubs'
import { REVIEW_LANGUAGES } from '../../utils/language'
import { COUNTRY_OPTIONS, uid } from '../../utils/community'
import { fileToPhotoDataUrl } from '../../utils/image'
import { TONE_ORDER, hashOf } from '../../utils/tones'
import { cn } from '../../utils/cn'

/** Start your own club: name, description, country, language, category, cover and visibility. */
export default function CreateClubDialog({ onClose }) {
  const { actions } = useCommunity()
  const toast = useToast()
  const navigate = useNavigate()
  const fileRef = useRef(null)
  const [f, setF] = useState({ name: '', description: '', country: 'Worldwide', language: 'English', kind: 'interest', cover: null, visibility: 'public' })
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const set = (p) => setF((x) => ({ ...x, ...p }))

  const languages = useMemo(() => [...new Set([...REVIEW_LANGUAGES.map((l) => l.id), ...SEED_CLUBS.map((c) => c.language)])].sort(), [])
  const hash = hashOf(f.name || 'club')
  const preview = { name: f.name || 'Your club', language: f.language, tone: TONE_ORDER[hash % TONE_ORDER.length], motif: hash % 6, cover: f.cover }

  const pickCover = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try { set({ cover: await fileToPhotoDataUrl(file, 1200, 0.8) }); setErrors((x) => ({ ...x, cover: null })) } catch (err) { setErrors((x) => ({ ...x, cover: err.message })) }
  }

  const submit = (e) => {
    e.preventDefault()
    const errs = {}
    if (f.name.trim().length < 3) errs.name = 'Give your club a name (3+ characters).'
    if (f.description.trim().length < 20) errs.description = 'Tell people what it’s about — at least 20 characters.'
    setErrors(errs)
    if (Object.keys(errs).length) return
    setBusy(true)
    const id = uid('club')
    const club = {
      id, name: f.name.trim(), description: f.description.trim(), kind: f.kind, language: f.language, country: f.country,
      tone: preview.tone, motif: preview.motif, cover: f.cover, members: 0, private: f.visibility === 'private',
      ownerId: 'me', hosts: ['me'], activity: 'New club', createdAt: Date.now(),
      focus: { language: f.language === 'English' ? undefined : f.language, country: f.country === 'Worldwide' || f.country === 'Other' ? undefined : f.country },
    }
    actions('createClub', { club })
    toast(`“${club.name}” is open`)
    onClose()
    navigate(`/community/${id}`)
  }

  return (
    <Modal open onClose={onClose} size="lg" title="Create a club" description="A cosy corner for people who love the same stories."
      footer={<><Button variant="ghost" onClick={onClose}>Cancel</Button><Button type="submit" form="create-club" disabled={busy}>Create club</Button></>}>
      <form id="create-club" onSubmit={submit} className="space-y-5" noValidate>
        <div className="overflow-hidden rounded-3xl">
          <ClubCover club={preview} ratio="aspect-[16/6]" glyphSize="text-6xl" />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" size="sm" variant="outline" icon={ImagePlus} onClick={() => fileRef.current?.click()}>{f.cover ? 'Change cover' : 'Upload cover image'}</Button>
          {f.cover && <Button type="button" size="sm" variant="ghost" icon={Trash2} onClick={() => set({ cover: null })}>Remove</Button>}
          <input ref={fileRef} type="file" accept="image/*" className="sr-only" tabIndex={-1} aria-label="Cover image file" onChange={pickCover} />
          <span className="text-xs text-cocoa-soft">Optional — we’ll make cover art for you otherwise.</span>
        </div>
        {errors.cover && <p role="alert" className="text-xs font-medium text-cocoa">⚠ {errors.cover}</p>}

        <Field label="Club name" error={errors.name}>{(id) => <TextInput id={id} value={f.name} maxLength={50} onChange={(e) => set({ name: e.target.value })} placeholder="e.g. Midnight Manga Readers" data-autofocus />}</Field>
        <Field label="Description" error={errors.description} hint={`${f.description.length}/300`}>{(id) => <TextArea id={id} value={f.description} maxLength={300} rows={3} onChange={(e) => set({ description: e.target.value })} placeholder="What will you read, watch and talk about?" />}</Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Language">{(id) => <select id={id} value={f.language} onChange={(e) => set({ language: e.target.value })} className={cn(inputClass, 'h-11')}>{languages.map((l) => <option key={l}>{l}</option>)}</select>}</Field>
          <Field label="Country / culture focus">{(id) => <select id={id} value={f.country} onChange={(e) => set({ country: e.target.value })} className={cn(inputClass, 'h-11')}>{COUNTRY_OPTIONS.map((l) => <option key={l}>{l}</option>)}</select>}</Field>
        </div>
        <Field label="Category">{(id) => <select id={id} value={f.kind} onChange={(e) => set({ kind: e.target.value })} className={cn(inputClass, 'h-11')}>{CLUB_KINDS.map((k) => <option key={k.id} value={k.id}>{k.label}</option>)}</select>}</Field>

        <div>
          <p className="mb-1.5 text-sm font-medium text-cocoa">Who can join?</p>
          <Segmented label="Visibility" value={f.visibility} onChange={(v) => set({ visibility: v })} options={[{ id: 'public', label: 'Public', icon: Globe }, { id: 'private', label: 'Private', icon: Lock }]} />
          <p className="mt-1.5 text-xs text-cocoa-soft">{f.visibility === 'public' ? 'Anyone can find the club, read it and join.' : 'Anyone can find the club, but only members see the discussions. People ask to join.'}</p>
        </div>
      </form>
    </Modal>
  )
}
