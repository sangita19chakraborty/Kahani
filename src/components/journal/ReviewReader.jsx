import { useState } from 'react'
import { CalendarDays, Globe, Languages, MapPin, Pencil, Quote, Tag, Trash2, Eye, EyeOff, Sparkles } from 'lucide-react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import CoverArt from '../ui/CoverArt'
import { Badge } from '../ui/Chip'
import { Stars } from '../ui/Stars'
import { Avatar } from '../cards/ProfileCard'
import TranslatePanel from './TranslatePanel'
import { STATUS_META, THEMES, TYPE_BY_ID, bodyParagraphs, formatDate } from '../../utils/journal'
import { langCode } from '../../utils/language'
import { cn } from '../../utils/cn'

/**
 * Full review "reader". Own entries get Edit / Publish-or-Make-private / Delete;
 * public reviews (yours or other people's) get the Translate panel.
 * Translation never replaces the original — the panel hands back which version to show.
 */
export default function ReviewReader({ entry, own, translateOpen = false, onClose, onEdit, onDelete, onSetStatus }) {
  const [showTranslate, setShowTranslate] = useState(translateOpen)
  const [tr, setTr] = useState({ view: 'original', translation: null, target: null })
  const [confirming, setConfirming] = useState(false)

  const c = entry.content
  const th = THEMES[entry.theme] ?? THEMES.butter
  const meta = STATUS_META[entry.status]
  const canTranslate = entry.status === 'public'
  const translated = tr.view === 'translated' && tr.translation
  const text = translated ? tr.translation : { reviewTitle: entry.reviewTitle, body: entry.body, quote: entry.quote }
  const lang = translated ? langCode(tr.target) : langCode(entry.reviewLanguage)

  const footer = own ? (
    confirming ? (
      <>
        <p className="text-sm text-cocoa">Delete this entry for good?</p>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={() => setConfirming(false)} data-autofocus>Keep it</Button>
          <Button size="sm" onClick={onDelete}>Yes, delete</Button>
        </div>
      </>
    ) : (
      <>
        <Button variant="ghost" size="sm" icon={Trash2} onClick={() => setConfirming(true)}>Delete</Button>
        <div className="flex flex-wrap gap-2">
          {entry.status !== 'draft' && (
            <Button
              variant="outline"
              size="sm"
              icon={entry.status === 'public' ? EyeOff : Eye}
              onClick={() => onSetStatus(entry.status === 'public' ? 'private' : 'public')}
            >
              {entry.status === 'public' ? 'Make private' : 'Publish to profile'}
            </Button>
          )}
          <Button size="sm" icon={Pencil} onClick={onEdit} data-autofocus>{entry.status === 'draft' ? 'Continue writing' : 'Edit'}</Button>
        </div>
      </>
    )
  ) : (
    <>
      <span />
      <Button onClick={onClose} data-autofocus>Close</Button>
    </>
  )

  return (
    <Modal
      open
      onClose={onClose}
      size="xl"
      title={c.title}
      description={`${TYPE_BY_ID[entry.type]?.label}${c.creator ? ` · ${c.creator}` : ''}`}
      footer={footer}
    >
      <div className="grid gap-8 md:grid-cols-[13rem_1fr]">
        {/* Left: cover + facts */}
        <aside className="mx-auto w-full max-w-[13rem] md:mx-0">
          <div className="relative">
            <span aria-hidden className={cn('absolute -top-2 left-1/2 z-10 h-5 w-16 -translate-x-1/2 rotate-2 rounded-[3px]', th.tape)} />
            <CoverArt kind={c.category === 'book' ? 'book' : 'poster'} title={c.title} creator={c.creator} tone={c.tone} motif={c.motif} language={c.language} image={c.cover} className="shadow-lift" />
          </div>
          <dl className={cn('mt-5 space-y-2.5 rounded-2xl p-4 text-sm', th.surface)}>
            {c.country && <Fact icon={MapPin} label="Country" value={c.country} />}
            {c.language && <Fact icon={Globe} label="Original language" value={c.language} />}
            {c.genre && <Fact icon={Sparkles} label="Genre" value={c.genre} />}
            <Fact icon={CalendarDays} label={entry.type === 'book' ? 'Finished' : 'Watched'} value={formatDate(entry.completedOn)} />
          </dl>
        </aside>

        {/* Right: the review */}
        <article className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            {entry.rating > 0 && (
              <>
                <Stars value={entry.rating} size={18} />
                <span className="font-display text-lg text-cocoa">{entry.rating.toFixed(1)}</span>
              </>
            )}
            {own && (
              <Badge tone={meta.tone} icon={meta.icon} title={meta.hint}>{meta.label}</Badge>
            )}
            <Badge tone="lavender" icon={Languages}>Written in {entry.reviewLanguage}</Badge>
            {translated && <Badge tone="butter">Translated · {tr.target}</Badge>}
          </div>

          {entry.author && (
            <p className="mt-3 flex items-center gap-2 text-sm text-cocoa-soft">
              <Avatar name={entry.author.name} tone={entry.author.tone} size="sm" className="!h-7 !w-7 !border text-xs" />
              <span><span className="font-medium text-cocoa">{entry.author.name}</span> · @{entry.author.username} · {entry.author.place}</span>
            </p>
          )}

          <h3 lang={lang} className="mt-4 text-pretty text-3xl leading-tight text-cocoa sm:text-4xl">{text.reviewTitle || 'Untitled review'}</h3>

          {canTranslate && (
            <div className="mt-5">
              {showTranslate ? (
                <TranslatePanel entry={entry} onChange={setTr} />
              ) : (
                <Button variant="lavender" size="sm" icon={Languages} onClick={() => setShowTranslate(true)}>Translate</Button>
              )}
            </div>
          )}

          <div lang={lang} className="mt-6 space-y-4 text-pretty font-display text-[18px] leading-8 text-cocoa">
            {bodyParagraphs(text.body).length ? (
              bodyParagraphs(text.body).map((p, i) => <p key={i}>{p}</p>)
            ) : (
              <p className="font-sans text-base italic text-cocoa-muted">No review text yet.</p>
            )}
          </div>

          {text.quote && (
            <figure className={cn('relative mt-7 rounded-3xl p-6 pl-12', th.surface)}>
              <Quote size={22} className={cn('absolute left-4 top-5', th.ink)} aria-hidden />
              <figcaption className="mb-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-cocoa-soft">
                {entry.type === 'book' ? 'Favourite passage / scene' : 'Memorable scene'}
              </figcaption>
              <blockquote lang={lang} className="text-pretty font-display text-lg italic leading-8 text-cocoa">{text.quote}</blockquote>
            </figure>
          )}

          {entry.images?.length > 0 && (
            <div className="mt-7">
              <h4 className="mb-3 font-sans text-sm font-semibold uppercase tracking-[0.14em] text-cocoa-soft">Scrapbook</h4>
              <ul className="flex flex-wrap gap-4">
                {entry.images.map((src, i) => (
                  <li key={i} className={cn('rounded-md bg-paper p-2 pb-4 shadow-soft', i % 2 ? 'rotate-1' : '-rotate-1')}>
                    <img src={src} loading="lazy" alt={`Scrapbook photo ${i + 1} for ${c.title}`} className="h-36 w-36 rounded-sm object-cover sm:h-44 sm:w-44" />
                  </li>
                ))}
              </ul>
            </div>
          )}

          {entry.tags?.length > 0 && (
            <ul className="mt-7 flex flex-wrap gap-2" aria-label="Tags">
              {entry.tags.map((t) => (
                <li key={t} className="inline-flex items-center gap-1 rounded-full bg-ivory-deep px-3 py-1 text-xs font-medium text-cocoa-soft">
                  <Tag size={11} aria-hidden /> {t}
                </li>
              ))}
            </ul>
          )}
        </article>
      </div>
    </Modal>
  )
}

function Fact({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-2.5">
      <Icon size={15} className="mt-0.5 shrink-0 text-cocoa-soft" aria-hidden />
      <div className="min-w-0">
        <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-cocoa-soft">{label}</dt>
        <dd className="text-cocoa">{value}</dd>
      </div>
    </div>
  )
}
