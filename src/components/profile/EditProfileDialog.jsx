import { Link } from 'react-router-dom'
import { useMemo, useRef, useState } from 'react'
import { ImagePlus, Trash2, RotateCcw } from 'lucide-react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import Chip from '../ui/Chip'
import { Avatar } from '../cards/ProfileCard'
import { Field, TextInput, TextArea } from '../ui/Inputs'
import { CATALOG, getCountries, getLanguages } from '../../utils/catalog'
import { TONE_ORDER, TONES } from '../../utils/tones'
import { fileToAvatarDataUrl } from '../../utils/image'
import { cn } from '../../utils/cn'

const USERNAME_RE = /^[a-z0-9._]{3,20}$/

function ChipPicker({ legend, options, value, onChange, labelOf = (o) => o }) {
  const toggle = (o) => onChange(value.includes(o) ? value.filter((v) => v !== o) : [...value, o])
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium text-cocoa">
        {legend} <span className="font-normal text-cocoa-soft">· {value.length} selected</span>
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <Chip key={o} active={value.includes(o)} onClick={() => toggle(o)} className="h-9 px-3.5">
            {labelOf(o)}
          </Chip>
        ))}
      </div>
    </fieldset>
  )
}

/** Edit everything on the profile. Changes are applied only on "Save changes". */
export default function EditProfileDialog({ profile, onClose, onSave, onResetDemo }) {
  const [form, setForm] = useState({ ...profile, goalTarget: profile.goal.target })
  const [errors, setErrors] = useState({})
  const [photoError, setPhotoError] = useState('')
  const fileRef = useRef(null)
  const set = (patch) => setForm((f) => ({ ...f, ...patch }))

  const genres = useMemo(() => {
    const counts = {}
    CATALOG.forEach((i) => (counts[i.genre] = (counts[i.genre] ?? 0) + 1))
    return Object.entries(counts).filter(([, n]) => n >= 3).map(([g]) => g).sort()
  }, [])

  const onPhoto = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      set({ avatar: await fileToAvatarDataUrl(file) })
      setPhotoError('')
    } catch (err) {
      setPhotoError(err.message)
    }
  }

  const submit = (e) => {
    e.preventDefault()
    const next = {}
    const username = form.username.trim().toLowerCase().replace(/^@/, '')
    if (!form.name.trim()) next.name = 'Please enter a name.'
    if (!USERNAME_RE.test(username)) next.username = '3–20 characters: lowercase letters, numbers, dots or underscores.'
    const target = Number(form.goalTarget)
    if (!Number.isInteger(target) || target < 1 || target > 500) next.goalTarget = 'Choose a goal between 1 and 500.'
    setErrors(next)
    if (Object.keys(next).length) return

    onSave({
      name: form.name.trim(),
      username,
      bio: form.bio.trim(),
      location: form.location.trim(),
      avatar: form.avatar,
      tone: form.tone,
      favCountries: form.favCountries,
      favLanguages: form.favLanguages,
      favGenres: form.favGenres,
      clubIds: form.clubIds,
      goal: { ...profile.goal, target },
    })
  }

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      title="Edit profile"
      footer={
        <>
          <Button variant="ghost" size="sm" icon={RotateCcw} onClick={onResetDemo}>Reset demo data</Button>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={onClose}>Cancel</Button>
            <Button type="submit" form="profile-form">Save changes</Button>
          </div>
        </>
      }
    >
      <form id="profile-form" onSubmit={submit} className="space-y-7">
        {/* Photo */}
        <div className="flex flex-wrap items-center gap-5">
          <Avatar name={form.name || 'You'} tone={form.tone} image={form.avatar} size="xl" />
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <input ref={fileRef} type="file" accept="image/*" className="sr-only" onChange={onPhoto} aria-label="Upload profile photo" tabIndex={-1} />
              <Button variant="soft" size="sm" icon={ImagePlus} onClick={() => fileRef.current?.click()}>
                {form.avatar ? 'Change photo' : 'Upload photo'}
              </Button>
              {form.avatar && <Button variant="ghost" size="sm" icon={Trash2} onClick={() => set({ avatar: null })}>Remove</Button>}
            </div>
            {photoError && <p className="text-xs font-medium text-cocoa" role="alert">⚠ {photoError}</p>}
            {!form.avatar && (
              <div className="flex items-center gap-2" role="radiogroup" aria-label="Avatar colour">
                <span className="text-xs text-cocoa-soft">Colour</span>
                {TONE_ORDER.map((t) => (
                  <button
                    key={t}
                    type="button"
                    role="radio"
                    aria-checked={form.tone === t}
                    aria-label={t}
                    onClick={() => set({ tone: t })}
                    className={cn('h-7 w-7 rounded-full border-2', TONES[t].bg, form.tone === t ? 'border-cocoa' : 'border-paper')}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Display name" error={errors.name}>
            {(id) => <TextInput id={id} data-autofocus value={form.name} maxLength={40} onChange={(e) => set({ name: e.target.value })} />}
          </Field>
          <Field label="Username" error={errors.username} hint="Your @handle on Kahani.">
            {(id) => <TextInput id={id} value={form.username} maxLength={20} onChange={(e) => set({ username: e.target.value })} />}
          </Field>
        </div>
        <Field label="Bio" hint={`${form.bio.length}/160`}>
          {(id) => <TextArea id={id} value={form.bio} maxLength={160} onChange={(e) => set({ bio: e.target.value })} className="min-h-20" />}
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Location (optional)">
            {(id) => <TextInput id={id} value={form.location} maxLength={40} placeholder="City, country" onChange={(e) => set({ location: e.target.value })} />}
          </Field>
          <Field label="Yearly reading goal (books)" error={errors.goalTarget}>
            {(id) => <TextInput id={id} type="number" inputMode="numeric" min={1} max={500} value={form.goalTarget} onChange={(e) => set({ goalTarget: e.target.value })} />}
          </Field>
        </div>

        <ChipPicker legend="Favourite countries" options={getCountries()} value={form.favCountries} onChange={(v) => set({ favCountries: v })} />
        <ChipPicker legend="Favourite languages" options={getLanguages()} value={form.favLanguages} onChange={(v) => set({ favLanguages: v })} />
        <ChipPicker legend="Favourite genres" options={genres} value={form.favGenres} onChange={(v) => set({ favGenres: v })} />
        <p className="rounded-2xl bg-lavender/40 px-4 py-3 text-sm text-cocoa">
          Clubs you’ve joined live in <Link to="/community" onClick={onClose} className="font-medium underline underline-offset-2">Community</Link> — join or leave them there.
        </p>
        <p className="text-xs text-cocoa-soft">Your favourite countries, languages and genres also shape the recommendations on Home and Discover.</p>
      </form>
    </Modal>
  )
}
