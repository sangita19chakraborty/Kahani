import { useEffect, useRef, useState } from 'react'
import { Languages, Loader2, Info } from 'lucide-react'
import Button from '../ui/Button'
import { Segmented } from '../ui/Inputs'
import { REVIEW_LANGUAGES, langLabel } from '../../utils/language'
import { TranslationUnavailable, availableTranslations, translateReview, translationInfo } from '../../services/translation'
import { storage } from '../../services/storage'
import { cn } from '../../utils/cn'

const PREF_KEY = 'pref:translateTo'

const defaultTarget = (entry) => {
  const pref = storage.get(PREF_KEY, 'English')
  if (pref !== entry.reviewLanguage) return pref
  return entry.reviewLanguage === 'English' ? 'Korean' : 'English'
}

/**
 * Translate UI for one public review. Controlled by the parent through `onChange`, which
 * receives `{ view: 'original' | 'translated', translation, target }` so the reader can swap
 * its text. The original is never modified — switching back is instant.
 *
 * Backed by services/translation.js. In demo mode it serves hand-written sample translations
 * and says so; see that file for how to plug in a real provider.
 */
export default function TranslatePanel({ entry, onChange }) {
  const info = translationInfo()
  const samples = availableTranslations(entry) // null when a live provider is registered
  const [target, setTarget] = useState(() => defaultTarget(entry))
  const [state, setState] = useState('idle') // idle | loading | done | unavailable | error
  const [result, setResult] = useState(null)
  const [view, setView] = useState('translated')
  const [message, setMessage] = useState('')
  const run = useRef(0)

  // A different review → start fresh.
  useEffect(() => {
    setState('idle')
    setResult(null)
    setView('original')
    setTarget(defaultTarget(entry))
  }, [entry.id]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    onChange({ view: state === 'done' ? view : 'original', translation: result, target })
  }, [state, view, result, target]) // eslint-disable-line react-hooks/exhaustive-deps

  const go = async (to = target) => {
    const ticket = ++run.current
    setTarget(to)
    setState('loading')
    storage.set(PREF_KEY, to)
    try {
      const out = await translateReview(entry, to)
      if (ticket !== run.current) return
      setResult(out)
      setView('translated')
      setState('done')
    } catch (err) {
      if (ticket !== run.current) return
      setResult(null)
      setMessage(err.message)
      setState(err instanceof TranslationUnavailable ? 'unavailable' : 'error')
    }
  }

  const options = REVIEW_LANGUAGES.filter((l) => l.id !== entry.reviewLanguage)
  const has = (id) => samples?.includes(id)

  return (
    <section aria-label="Translate this review" className="rounded-3xl border border-lavender-deep/60 bg-lavender/40 p-4 sm:p-5">
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-0 flex-1 basis-48">
          <label htmlFor={`tl-${entry.id}`} className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-cocoa">
            <Languages size={15} aria-hidden /> Translate into
          </label>
          <select
            id={`tl-${entry.id}`}
            value={target}
            onChange={(e) => {
              setTarget(e.target.value)
              if (state !== 'idle') setState('idle')
            }}
            className="h-11 w-full rounded-2xl border border-cocoa-line bg-paper px-4 text-sm text-cocoa focus:border-blush-deep focus:outline-none focus:ring-2 focus:ring-blush"
          >
            {options.map((l) => (
              <option key={l.id} value={l.id}>
                {langLabel(l.id)}
                {samples ? (has(l.id) ? ' — sample available' : '') : ''}
              </option>
            ))}
          </select>
        </div>
        <Button onClick={() => go()} disabled={state === 'loading'} variant="primary" icon={state === 'loading' ? Loader2 : Languages} className={cn(state === 'loading' && '[&_svg]:animate-spin')}>
          {state === 'loading' ? 'Translating…' : state === 'done' ? 'Translate again' : 'Translate'}
        </Button>
      </div>

      <div aria-live="polite" className="mt-4 space-y-3">
        {state === 'done' && (
          <>
            <Segmented
              label="Show original or translation"
              value={view}
              onChange={setView}
              options={[
                { id: 'original', label: `Original · ${entry.reviewLanguage}` },
                { id: 'translated', label: `Translated · ${target}` },
              ]}
              className="max-w-full flex-wrap"
            />
            <p className="flex items-start gap-2 text-xs leading-relaxed text-cocoa-soft">
              <Info size={14} className="mt-px shrink-0" aria-hidden />
              <span>
                {view === 'translated' ? (
                  <>
                    <strong className="font-semibold text-cocoa">Translated</strong> from {entry.reviewLanguage} to {target}.{' '}
                  </>
                ) : (
                  <>
                    <strong className="font-semibold text-cocoa">Original</strong> text, as written in {entry.reviewLanguage}.{' '}
                  </>
                )}
                {info.demo
                  ? 'This is a hand-written sample translation — no live translation service is connected in this demo.'
                  : `Machine translation by ${info.name}; it may miss nuance.`}{' '}
                The original is always kept.
              </span>
            </p>
          </>
        )}

        {state === 'unavailable' && (
          <div role="status" className="rounded-2xl bg-paper p-4 text-sm text-cocoa-soft">
            <p className="font-medium text-cocoa">{message}</p>
            <p className="mt-1">
              This demo has no live translation service connected, so only some reviews come with pre-written sample translations.
              Developers can plug one in at <code className="rounded bg-ivory-deep px-1.5 py-0.5 text-xs">src/services/translation.js</code>.
            </p>
            {samples?.length > 0 && (
              <p className="mt-3 flex flex-wrap items-center gap-2">
                Available for this review:
                {samples.map((l) => (
                  <button key={l} type="button" onClick={() => go(l)} className="rounded-full bg-lavender px-3 py-1 text-xs font-medium text-cocoa hover:bg-lavender-deep/70">
                    {l}
                  </button>
                ))}
              </p>
            )}
          </div>
        )}

        {state === 'error' && (
          <p role="alert" className="rounded-2xl bg-paper p-4 text-sm text-cocoa">
            Couldn’t translate this review right now. {message} The original is unchanged.
          </p>
        )}

        {state === 'idle' && (
          <p className="text-xs text-cocoa-soft">
            {info.demo
              ? 'Demo mode: translations are hand-written samples, not a live service. The original review stays as written.'
              : `Translations by ${info.name}. The original review stays as written.`}
          </p>
        )}
      </div>
    </section>
  )
}
