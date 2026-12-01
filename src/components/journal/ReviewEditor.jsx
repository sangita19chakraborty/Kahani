import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { Check, ImagePlus, Languages, Lock, Globe, Plus, Search, Wand2, X } from 'lucide-react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import Chip from '../ui/Chip'
import CoverArt from '../ui/CoverArt'
import { Field, TextInput, TextArea, inputClass } from '../ui/Inputs'
import { StarInput } from '../ui/Stars'
import JournalCard from './JournalCard'
import { useToast } from '../../context/ToastContext'
import { categoryLabel, filterCatalog, getCountries, getGenres, getLanguages } from '../../utils/catalog'
import {
  JOURNAL_TYPES, MAX_IMAGES, MAX_TAGS, SUGGESTED_TAGS, TEMPLATES, THEMES, TYPE_BY_ID,
  contentFromItem, customContent, emptyEntry, todayISO, validateEntry,
} from '../../utils/journal'
import { REVIEW_LANGUAGES, detectLanguage, langLabel } from '../../utils/language'
import { fileToPhotoDataUrl } from '../../utils/image'
import { TONE_ORDER } from '../../utils/tones'
import { cn } from '../../utils/cn'

const sameJSON = (a, b) => JSON.stringify(a) === JSON.stringify(b)

/**
 * The review editor: choose a type and a title, rate it, write in any supported language
 * (auto-detected), add a favourite quote/scene, tags and photos, pick a card template + pastel
 * theme with a live preview, and decide who sees it (draft · private · published).
 *
 * `entry` present → editing. `initial` ({type?, item?}) pre-selects content when launched from the library.
 * onSave(entry, mode) — mode is 'draft' or 'final'.
 */
export default function ReviewEditor({ entry, initial, onClose, onSave }) {
  const editing = Boolean(entry)
  const toast = useToast()
  const [form, setForm] = useState(() => {
    if (entry) return structuredClone(entry)
    const base = emptyEntry(initial?.type ?? 'book')
    if (initial?.item) {
      base.content = contentFromItem(initial.item)
      base.theme = initial.item.tone
    }
    return base
  })
  const original = useRef(form)
  const [visibility, setVisibility] = useState(entry?.status === 'public' ? 'public' : 'private')
  const [langManual, setLangManual] = useState(editing)
  const [detected, setDetected] = useState(null)
  const [errors, setErrors] = useState({})
  const [discarding, setDiscarding] = useState(false)

  const set = (patch) => setForm((f) => ({ ...f, ...patch }))
  const setContent = (patch) => setForm((f) => ({ ...f, content: { ...f.content, ...patch } }))
  const clearError = (k) => setErrors((e) => (e[k] ? { ...e, [k]: undefined } : e))
  const dirty = !sameJSON(form, original.current)

  // Auto-detect the language of what's being written (unless the writer chose one).
  useEffect(() => {
    const t = setTimeout(() => {
      const d = detectLanguage(`${form.reviewTitle}\n${form.body}`)
      setDetected(d)
      if (d && !langManual && d.language !== form.reviewLanguage) set({ reviewLanguage: d.language })
    }, 350)
    return () => clearTimeout(t)
  }, [form.reviewTitle, form.body, langManual]) // eslint-disable-line react-hooks/exhaustive-deps

  const requestClose = () => (dirty ? setDiscarding(true) : onClose())

  const changeType = (type) => {
    setForm((f) => {
      const c = f.content
      const keep = !c || (c.itemId ? TYPE_BY_ID[type].categories.includes(c.category) : true)
      return {
        ...f,
        type,
        content: keep ? (c && !c.itemId ? { ...c, category: TYPE_BY_ID[type].fallbackCategory } : c) : null,
      }
    })
    clearError('content')
  }

  const submit = (mode) => {
    const draft = mode === 'draft'
    const errs = validateEntry(form, { draft })
    setErrors(errs)
    if (Object.keys(errs).length) {
      requestAnimationFrame(() => document.querySelector('[data-editor] [data-invalid]')?.scrollIntoView({ block: 'center', behavior: 'smooth' }))
      return
    }
    onSave({ ...form, status: draft ? 'draft' : visibility }, mode)
  }

  const errorCount = Object.values(errors).filter(Boolean).length
  const th = THEMES[form.theme] ?? THEMES.butter

  const previewEntry = useMemo(
    () => ({
      ...form,
      content: form.content ?? { ...customContent(form.type, 'Your title here', form.theme), country: '', language: '' },
      status: 'private',
    }),
    [form],
  )

  return (
    <Modal
      open
      onClose={requestClose}
      size="xl"
      title={editing ? 'Edit your review' : 'New journal entry'}
      description="Write it the way you’d tell a friend — in any language you like."
      footer={
        discarding ? (
          <>
            <p className="text-sm text-cocoa">Discard your unsaved changes?</p>
            <div className="flex gap-2">
              <Button variant="ghost" onClick={() => setDiscarding(false)} data-autofocus>Keep editing</Button>
              <Button onClick={onClose}>Discard</Button>
            </div>
          </>
        ) : (
          <>
            <p role="status" className="text-sm text-cocoa-soft">
              {errorCount > 0 ? `⚠ ${errorCount} thing${errorCount > 1 ? 's' : ''} to fix above` : visibility === 'public' ? 'Will appear on your public profile.' : 'Only you can see this.'}
            </p>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => submit('draft')}>Save as draft</Button>
              <Button onClick={() => submit('final')}>{visibility === 'public' ? 'Publish entry' : 'Save to journal'}</Button>
            </div>
          </>
        )
      }
    >
      <div data-editor className="grid gap-8 lg:grid-cols-[21rem_1fr]">
        {/* ——— Right on desktop: the form ——— */}
        <div className="min-w-0 space-y-7 lg:order-2">
          <Section n="1" title="What are you reviewing?">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Type of content">
              {JOURNAL_TYPES.map((t) => (
                <Chip key={t.id} active={form.type === t.id} icon={t.icon} onClick={() => changeType(t.id)}>{t.label}</Chip>
              ))}
            </div>
            <ContentPicker type={form.type} content={form.content} onPick={(c) => { set({ content: c, theme: c.tone }); clearError('content') }} onClear={() => set({ content: null })} onChange={setContent} error={errors.content} toast={toast} />
          </Section>

          <Section n="2" title="How was it?">
            <div className="grid gap-5 sm:grid-cols-[1fr_12rem]">
              <Field label="Your rating" error={errors.rating}>
                {(id) => <div data-invalid={errors.rating ? '' : undefined}><StarInput id={id} value={form.rating} onChange={(v) => { set({ rating: v }); clearError('rating') }} /></div>}
              </Field>
              <Field label={form.type === 'book' ? 'Date finished' : 'Date watched'} error={errors.completedOn}>
                {(id) => (
                  <TextInput id={id} type="date" max={todayISO()} value={form.completedOn} data-invalid={errors.completedOn ? '' : undefined}
                    onChange={(e) => { set({ completedOn: e.target.value }); clearError('completedOn') }} />
                )}
              </Field>
            </div>
          </Section>

          <Section n="3" title="Your review">
            <div className="grid gap-5">
              <Field label="Review heading" error={errors.reviewTitle} hint="A short line, like a chapter title.">
                {(id) => (
                  <TextInput id={id} value={form.reviewTitle} maxLength={90} placeholder="e.g. A quiet that says everything" data-invalid={errors.reviewTitle ? '' : undefined}
                    onChange={(e) => { set({ reviewTitle: e.target.value }); clearError('reviewTitle') }} />
                )}
              </Field>
              <Field label="Your thoughts" error={errors.body}>
                {(id) => (
                  <>
                    <TextArea id={id} value={form.body} rows={8} maxLength={4000} data-invalid={errors.body ? '' : undefined}
                      placeholder="What stayed with you? Write in English, 한국어, 日本語, 中文, हिन्दी, বাংলা, ไทย, Español or Français…"
                      className="min-h-44 text-[15px] leading-7"
                      onChange={(e) => { set({ body: e.target.value }); clearError('body') }} />
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                      <LanguageSelect
                        value={form.reviewLanguage}
                        detected={detected}
                        manual={langManual}
                        onChange={(v) => { setLangManual(true); set({ reviewLanguage: v }) }}
                        onAuto={() => { setLangManual(false); if (detected) set({ reviewLanguage: detected.language }) }}
                      />
                      <span className="text-xs text-cocoa-muted">{form.body.length} / 4000</span>
                    </div>
                  </>
                )}
              </Field>
              <Field label="Favourite quote or memorable scene" hint="In your own words — a line you loved, or a scene you can’t forget. Optional.">
                {(id) => <TextArea id={id} value={form.quote} rows={3} maxLength={400} className="min-h-20 font-display italic" placeholder="e.g. The dinner scene where nobody says what they mean…" onChange={(e) => set({ quote: e.target.value })} />}
              </Field>
            </div>
          </Section>

          <Section n="4" title="Memory details">
            <div className="grid gap-5">
              <Field label="Personal tags" hint={`Up to ${MAX_TAGS}. Press Enter or comma to add.`}>
                {(id) => <TagInput id={id} tags={form.tags} onChange={(tags) => set({ tags })} />}
              </Field>
              <PhotoPicker images={form.images} onChange={(images) => set({ images })} toast={toast} />
            </div>
          </Section>

          <Section n="5" title="Who can see it?">
            <div role="radiogroup" aria-label="Privacy" className="grid gap-3 sm:grid-cols-2">
              {[
                { id: 'private', icon: Lock, title: 'Private', text: 'Stays in your journal. Only you can read it.' },
                { id: 'public', icon: Globe, title: 'Publish to profile', text: 'Appears on your public profile, with a Translate button for readers.' },
              ].map(({ id, icon: Icon, title, text }) => {
                const on = visibility === id
                return (
                  <button key={id} type="button" role="radio" aria-checked={on} onClick={() => setVisibility(id)}
                    className={cn('flex items-start gap-3 rounded-2xl border p-4 text-left transition-colors', on ? 'border-cocoa bg-blush/50' : 'border-cocoa-line bg-paper hover:border-blush-deep')}>
                    <span className={cn('mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full', on ? 'bg-cocoa text-ivory' : 'bg-ivory-deep text-cocoa-soft')}><Icon size={16} aria-hidden /></span>
                    <span><span className="block font-medium text-cocoa">{title}</span><span className="block text-sm text-cocoa-soft">{text}</span></span>
                  </button>
                )
              })}
            </div>
            <p className="mt-2 text-xs text-cocoa-soft">Not ready? “Save as draft” keeps an unfinished entry, visible only to you.</p>
          </Section>
        </div>

        {/* ——— Left on desktop: style + live preview ——— */}
        <aside className="min-w-0 space-y-5 lg:sticky lg:top-0 lg:order-1 lg:self-start" aria-label="Card style and preview">
          <h3 className="font-sans text-sm font-semibold uppercase tracking-[0.14em] text-cocoa-soft">Make it yours</h3>
          <div role="radiogroup" aria-label="Card template" className="grid grid-cols-2 gap-2">
            {TEMPLATES.map((t) => {
              const on = form.template === t.id
              return (
                <button key={t.id} type="button" role="radio" aria-checked={on} onClick={() => set({ template: t.id })}
                  className={cn('rounded-2xl border px-3 py-2 text-left transition-colors', on ? 'border-cocoa bg-blush/50' : 'border-cocoa-line bg-paper hover:border-blush-deep')}>
                  <span className="flex items-center justify-between text-sm font-medium text-cocoa">{t.label}{on && <Check size={14} aria-hidden />}</span>
                  <span className="block truncate text-[11px] text-cocoa-soft">{t.hint}</span>
                </button>
              )
            })}
          </div>
          <div role="radiogroup" aria-label="Colour theme" className="flex items-center gap-2.5">
            {TONE_ORDER.map((tone) => {
              const t = THEMES[tone]
              const on = form.theme === tone
              return (
                <button key={tone} type="button" role="radio" aria-checked={on} aria-label={`${t.label} theme`} title={t.label} onClick={() => set({ theme: tone })}
                  className={cn('grid h-9 w-9 place-items-center rounded-full border-2 transition-transform hover:scale-105', t.solid, on ? 'border-cocoa' : 'border-paper shadow-soft')}>
                  {on && <Check size={14} className="text-cocoa" aria-hidden />}
                </button>
              )
            })}
            <span className="text-xs text-cocoa-soft">{th.label}</span>
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-cocoa-muted">Live preview</p>
            <div className="rounded-3xl bg-ivory-deep/70 p-3 sm:p-4">
              <JournalCard entry={previewEntry} onOpen={() => {}} />
            </div>
          </div>
        </aside>
      </div>
    </Modal>
  )
}

const Section = ({ n, title, children }) => (
  <section>
    <h3 className="mb-3 flex items-center gap-2.5 text-xl text-cocoa">
      <span className="grid h-7 w-7 place-items-center rounded-full bg-lavender font-sans text-xs font-semibold">{n}</span>
      {title}
    </h3>
    <div className="space-y-4">{children}</div>
  </section>
)

/* ——— title search + details ——— */

function ContentPicker({ type, content, onPick, onClear, onChange, error, toast }) {
  const [q, setQ] = useState('')
  const [manual, setManual] = useState(Boolean(content && !content.itemId))
  const cats = TYPE_BY_ID[type].categories
  const results = useMemo(() => filterCatalog({ q, sort: 'popular' }).filter((i) => cats.includes(i.category)).slice(0, 6), [q, cats])
  const coverInput = useRef(null)
  const listId = useId()

  useEffect(() => { if (!content) setManual(false) }, [content])

  const uploadCover = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      onChange({ cover: await fileToPhotoDataUrl(file, 600) })
    } catch (err) {
      toast(err.message)
    }
  }

  if (!content) {
    return (
      <div data-invalid={error ? '' : undefined}>
        <div className="relative">
          <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-cocoa-soft" aria-hidden />
          <input
            type="search" value={q} onChange={(e) => setQ(e.target.value)}
            placeholder={`Search ${TYPE_BY_ID[type].label.toLowerCase()} titles, countries, languages…`}
            aria-label={`Search ${TYPE_BY_ID[type].label} titles`}
            className={cn(inputClass, 'h-11 pl-11 [&::-webkit-search-cancel-button]:hidden')}
          />
        </div>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2" aria-label="Matching titles">
          {results.map((item) => (
            <li key={item.id}>
              <button type="button" onClick={() => onPick(contentFromItem(item))}
                className="flex w-full items-center gap-3 rounded-2xl bg-paper p-2.5 pr-3 text-left shadow-soft transition-colors hover:bg-blush/40">
                <span className="w-9 shrink-0"><CoverArt compact title={item.title} tone={item.tone} motif={item.motif} image={item.image} /></span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-cocoa">{item.title}</span>
                  <span className="block truncate text-xs text-cocoa-soft">{item.language} · {item.country} · {item.year}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        {results.length === 0 && <p className="mt-3 text-sm text-cocoa-soft">Nothing matches “{q}” in {TYPE_BY_ID[type].label.toLowerCase()} titles yet.</p>}
        <button type="button" onClick={() => { onPick(customContent(type, '', undefined)); setManual(true) }}
          className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-cocoa underline underline-offset-4">
          <Plus size={14} aria-hidden /> Can’t find it? Add it by hand
        </button>
        {error && <p className="mt-2 text-xs font-medium text-cocoa" role="alert">⚠ {error}</p>}
      </div>
    )
  }

  const listCountries = `${listId}-c`
  const listLangs = `${listId}-l`
  const listGenres = `${listId}-g`
  return (
    <div className="rounded-3xl bg-paper p-4 shadow-soft" data-invalid={error ? '' : undefined}>
      <div className="flex items-start gap-4">
        <div className="w-16 shrink-0">
          <CoverArt compact={false} kind={content.category === 'book' ? 'book' : 'poster'} title={content.title || 'Untitled'} tone={content.tone} motif={content.motif} image={content.cover} />
        </div>
        <div className="min-w-0 flex-1">
          {manual ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Title" error={error} className="sm:col-span-2">
                {(id) => <TextInput id={id} data-autofocus value={content.title} maxLength={120} placeholder="Title" onChange={(e) => onChange({ title: e.target.value })} />}
              </Field>
              <Field label={type === 'book' ? 'Author' : 'Director / creator'} className="sm:col-span-2">
                {(id) => <TextInput id={id} value={content.creator} maxLength={80} onChange={(e) => onChange({ creator: e.target.value })} />}
              </Field>
            </div>
          ) : (
            <>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-cocoa-soft">{categoryLabel(content.category)}</p>
              <p className="text-lg font-semibold leading-snug text-cocoa">{content.title}</p>
              {content.creator && <p className="text-sm text-cocoa-soft">{content.creator}</p>}
            </>
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={onClear}>Change title</Button>
            <Button variant="ghost" size="sm" icon={ImagePlus} onClick={() => coverInput.current?.click()}>{content.cover ? 'Replace cover' : 'Use my own cover'}</Button>
            {content.cover && <Button variant="ghost" size="sm" onClick={() => onChange({ cover: null })}>Remove cover</Button>}
            <input ref={coverInput} type="file" accept="image/*" className="sr-only" tabIndex={-1} onChange={uploadCover} aria-label="Upload cover image" />
          </div>
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <Field label="Country">
          {(id) => <TextInput id={id} list={listCountries} value={content.country} maxLength={60} onChange={(e) => onChange({ country: e.target.value })} />}
        </Field>
        <Field label="Original language">
          {(id) => <TextInput id={id} list={listLangs} value={content.language} maxLength={40} onChange={(e) => onChange({ language: e.target.value })} />}
        </Field>
        <Field label="Genre">
          {(id) => <TextInput id={id} list={listGenres} value={content.genre} maxLength={40} onChange={(e) => onChange({ genre: e.target.value })} />}
        </Field>
      </div>
      <datalist id={listCountries}>{getCountries().map((c) => <option key={c} value={c} />)}</datalist>
      <datalist id={listLangs}>{getLanguages().map((c) => <option key={c} value={c} />)}</datalist>
      <datalist id={listGenres}>{getGenres().map((c) => <option key={c} value={c} />)}</datalist>
    </div>
  )
}

/* ——— language select with detection ——— */

export function LanguageSelect({ value, detected, manual, onChange, onAuto }) {
  const id = useId()
  return (
    <div className="flex flex-wrap items-center gap-2 text-xs text-cocoa-soft">
      <label htmlFor={id} className="inline-flex items-center gap-1.5 font-medium text-cocoa"><Languages size={14} aria-hidden /> Written in</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)}
        className="h-9 rounded-full border border-cocoa-line bg-paper px-3 text-sm text-cocoa focus:border-blush-deep focus:outline-none focus:ring-2 focus:ring-blush">
        {REVIEW_LANGUAGES.map((l) => <option key={l.id} value={l.id}>{langLabel(l.id)}</option>)}
      </select>
      {!manual && detected && (
        <span className="inline-flex items-center gap-1 rounded-full bg-sage px-2.5 py-1 text-cocoa">
          <Wand2 size={12} aria-hidden /> Auto-detected{detected.confidence === 'low' ? ' (best guess)' : ''}
        </span>
      )}
      {manual && (
        <button type="button" onClick={onAuto} className="inline-flex items-center gap-1 underline underline-offset-2 hover:text-cocoa">
          <Wand2 size={12} aria-hidden /> Auto-detect
        </button>
      )}
    </div>
  )
}

/* ——— tags ——— */

function TagInput({ id, tags, onChange }) {
  const [text, setText] = useState('')
  const add = (raw) => {
    const t = raw.trim().replace(/^#/, '').slice(0, 24)
    if (!t || tags.some((x) => x.toLowerCase() === t.toLowerCase()) || tags.length >= MAX_TAGS) return
    onChange([...tags, t])
  }
  const commit = () => {
    add(text)
    setText('')
  }
  const suggestions = SUGGESTED_TAGS.filter((s) => !tags.includes(s)).slice(0, 6)
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-cocoa-line bg-paper p-2 focus-within:border-blush-deep focus-within:ring-2 focus-within:ring-blush">
        {tags.map((t) => (
          <span key={t} className="inline-flex items-center gap-1 rounded-full bg-lavender px-3 py-1 text-sm text-cocoa">
            #{t}
            <button type="button" onClick={() => onChange(tags.filter((x) => x !== t))} aria-label={`Remove tag ${t}`} className="rounded-full p-0.5 hover:bg-lavender-deep/60"><X size={12} aria-hidden /></button>
          </span>
        ))}
        <input
          id={id} value={text} disabled={tags.length >= MAX_TAGS}
          onChange={(e) => (e.target.value.endsWith(',') ? (add(e.target.value.slice(0, -1)), setText('')) : setText(e.target.value))}
          onKeyDown={(e) => {
            if (e.key === 'Enter') { e.preventDefault(); commit() }
            else if (e.key === 'Backspace' && !text && tags.length) onChange(tags.slice(0, -1))
          }}
          onBlur={commit}
          placeholder={tags.length ? '' : 'cosy, rewatch, cried…'}
          className="h-8 min-w-[8rem] flex-1 bg-transparent px-2 text-sm text-cocoa placeholder:text-cocoa-soft/70 focus:outline-none"
        />
      </div>
      {suggestions.length > 0 && tags.length < MAX_TAGS && (
        <div className="mt-2 flex flex-wrap gap-1.5" aria-label="Suggested tags">
          {suggestions.map((s) => (
            <button key={s} type="button" onClick={() => add(s)} className="rounded-full border border-cocoa-line px-2.5 py-1 text-xs text-cocoa-soft hover:bg-ivory-deep hover:text-cocoa">+ {s}</button>
          ))}
        </div>
      )}
    </div>
  )
}

/* ——— optional photos ——— */

function PhotoPicker({ images, onChange, toast }) {
  const input = useRef(null)
  const id = useId()
  const add = async (e) => {
    const files = [...(e.target.files ?? [])].slice(0, MAX_IMAGES - images.length)
    e.target.value = ''
    const next = [...images]
    for (const f of files) {
      try {
        next.push(await fileToPhotoDataUrl(f))
      } catch (err) {
        toast(err.message)
      }
    }
    onChange(next)
  }
  return (
    <div>
      <p className="mb-1.5 text-sm font-medium text-cocoa">Scrapbook photos <span className="font-normal text-cocoa-soft">(optional, up to {MAX_IMAGES})</span></p>
      <div className="flex flex-wrap items-center gap-3">
        {images.map((src, i) => (
          <div key={i} className={cn('relative rounded-md bg-paper p-1.5 pb-3 shadow-soft', i % 2 ? 'rotate-1' : '-rotate-1')}>
            <img src={src} loading="lazy" alt={`Photo ${i + 1}`} className="h-20 w-20 rounded-sm object-cover" />
            <button type="button" onClick={() => onChange(images.filter((_, j) => j !== i))} aria-label={`Remove photo ${i + 1}`}
              className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full bg-cocoa text-ivory"><X size={12} aria-hidden /></button>
          </div>
        ))}
        {images.length < MAX_IMAGES && (
          <>
            <button type="button" onClick={() => input.current?.click()}
              className="grid h-[5.75rem] w-24 place-items-center rounded-md border-2 border-dashed border-cocoa-line bg-paper text-xs text-cocoa-soft transition-colors hover:border-blush-deep hover:bg-blush/30">
              <span className="flex flex-col items-center gap-1"><ImagePlus size={18} aria-hidden /> Add photo</span>
            </button>
            <input ref={input} id={id} type="file" accept="image/*" multiple className="sr-only" tabIndex={-1} onChange={add} aria-label="Add scrapbook photos" />
          </>
        )}
      </div>
      <p className="mt-1.5 text-xs text-cocoa-soft">Photos are shrunk and kept in this browser only.</p>
    </div>
  )
}
