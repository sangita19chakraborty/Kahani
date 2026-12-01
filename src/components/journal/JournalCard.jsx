import { ArrowRight, Globe, Languages, MapPin, PenLine } from 'lucide-react'
import CoverArt from '../ui/CoverArt'
import { Stars } from '../ui/Stars'
import { Badge } from '../ui/Chip'
import { Avatar } from '../cards/ProfileCard'
import { STATUS_META, THEMES, TYPE_BY_ID, formatDate, previewOf } from '../../utils/journal'
import { langCode } from '../../utils/language'
import { cn } from '../../utils/cn'

/**
 * A compact journal / review card in one of four scrapbook templates
 * (diary · polaroid · ticket · postcard) and five pastel themes.
 *
 *   <JournalCard entry={e} onOpen={(entry, { translate }) => …} owner />
 *
 * `owner` shows the privacy badge (Draft / Private / Published). Community reviews pass
 * `entry.author` and get a small byline instead.
 */
export default function JournalCard({ entry, onOpen, owner = false, className }) {
  const T = TEMPLATES_IMPL[entry.template] ?? Diary
  const th = THEMES[entry.theme] ?? THEMES.butter
  return (
    <T entry={entry} th={th} owner={owner} onOpen={onOpen} className={className} />
  )
}

/* ——— shared pieces ——— */

const coverKind = (c) => (c.category === 'book' ? 'book' : 'poster')

function Cover({ entry, className, ratio, useFirstPhoto = false }) {
  const c = entry.content
  const photo = useFirstPhoto ? entry.images?.[0] : null
  return (
    <CoverArt
      compact={!photo}
      kind={coverKind(c)}
      title={c.title}
      tone={c.tone}
      motif={c.motif}
      image={photo ?? c.cover}
      ratio={ratio}
      className={className}
    />
  )
}

/** Washi tape strip. */
const Tape = ({ th, className }) => (
  <span
    aria-hidden
    className={cn('absolute h-5 w-16 rounded-[3px] opacity-90 shadow-soft', th.tape, className)}
    style={{ backgroundImage: 'repeating-linear-gradient(90deg, rgba(255,253,249,.35) 0 4px, transparent 4px 8px)' }}
  />
)

function StatusPill({ entry }) {
  const m = STATUS_META[entry.status]
  return (
    <Badge tone={m.tone} icon={m.icon} className="px-2 py-0.5 text-[11px]">
      {m.label}
    </Badge>
  )
}

function Meta({ entry, className }) {
  const c = entry.content
  const mine = entry.reviewLanguage && c.language && entry.reviewLanguage !== c.language
  return (
    <p className={cn('flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-cocoa-soft', className)}>
      {c.country && (
        <span className="inline-flex items-center gap-1"><MapPin size={12} aria-hidden /> {c.country}</span>
      )}
      {c.language && (
        <span className="inline-flex items-center gap-1"><Globe size={12} aria-hidden /> {c.language}</span>
      )}
      {mine && (
        <span className="inline-flex items-center gap-1" title={`Review written in ${entry.reviewLanguage}`}>
          <PenLine size={12} aria-hidden /> in {entry.reviewLanguage}
        </span>
      )}
    </p>
  )
}

function Byline({ entry }) {
  const a = entry.author
  if (!a) return null
  return (
    <div className="mt-3 flex items-center gap-2 text-xs text-cocoa-soft">
      <Avatar name={a.name} tone={a.tone} size="sm" className="!h-6 !w-6 !border text-[10px]" />
      <span className="truncate"><span className="font-medium text-cocoa">{a.name}</span> · {a.place}</span>
    </div>
  )
}

function Text({ entry, clamp = 'line-clamp-3', className }) {
  const heading = entry.reviewTitle?.trim() || 'Untitled review'
  const body = previewOf(entry.body)
  const lang = langCode(entry.reviewLanguage)
  return (
    <>
      <h3 lang={lang} className="mt-4 text-pretty text-xl leading-snug text-cocoa">{heading}</h3>
      {body ? (
        <p lang={lang} className={cn('mt-2 text-pretty text-[15px] leading-7 text-cocoa-soft', clamp, className)}>{body}</p>
      ) : (
        <p className="mt-2 text-sm italic text-cocoa-muted">No review text yet.</p>
      )}
      {entry.tags?.length > 0 && (
        <p className="mt-2 truncate text-xs text-cocoa-muted">{entry.tags.slice(0, 3).map((t) => `#${t}`).join('  ')}</p>
      )}
    </>
  )
}

function Footer({ entry, onOpen }) {
  const title = entry.content.title
  return (
    <div className="mt-4 flex items-center justify-between gap-2">
      <button
        type="button"
        onClick={() => onOpen?.(entry)}
        aria-label={`Read more: ${title}`}
        className="inline-flex items-center gap-1 text-sm font-semibold text-cocoa underline-offset-4 hover:underline"
      >
        Read more <ArrowRight size={14} aria-hidden />
      </button>
      {entry.status === 'public' && (
        <button
          type="button"
          onClick={() => onOpen?.(entry, { translate: true })}
          aria-label={`Translate review of ${title}`}
          className="inline-flex h-8 items-center gap-1.5 rounded-full border border-cocoa-line bg-paper/80 px-3 text-xs font-medium text-cocoa transition-colors hover:bg-paper"
        >
          <Languages size={13} aria-hidden /> Translate
        </button>
      )}
    </div>
  )
}

const TitleBlock = ({ entry, owner }) => (
  <div className="min-w-0 flex-1">
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-cocoa-soft">{TYPE_BY_ID[entry.type]?.label}</span>
      {owner && <StatusPill entry={entry} />}
    </div>
    <h4 className="mt-1 line-clamp-2 font-sans text-[15px] font-semibold leading-snug text-cocoa">{entry.content.title}</h4>
    <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
      {entry.rating > 0 ? <Stars value={entry.rating} size={13} /> : <span className="text-xs text-cocoa-muted">Not rated</span>}
      <span className="text-xs text-cocoa-soft">{formatDate(entry.completedOn)}</span>
    </div>
  </div>
)

const base = 'relative break-inside-avoid transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lift'

/* ——— templates ——— */

/** Ruled diary page with washi tape. */
function Diary({ entry, th, owner, onOpen, className }) {
  return (
    <article className={cn(base, 'rounded-3xl border bg-paper p-5 pt-7 shadow-soft', th.edge, className)}>
      <Tape th={th} className="-top-2 left-8 -rotate-3" />
      <div className="flex gap-4">
        <div className="w-[4.5rem] shrink-0"><Cover entry={entry} /></div>
        <TitleBlock entry={entry} owner={owner} />
      </div>
      <Meta entry={entry} className="mt-3" />
      <h3 lang={langCode(entry.reviewLanguage)} className="mt-4 text-pretty text-xl leading-snug text-cocoa">{entry.reviewTitle?.trim() || 'Untitled review'}</h3>
      <div
        className="mt-2 rounded-lg"
        style={{ backgroundImage: `linear-gradient(transparent 27px, ${th.line} 28px)`, backgroundSize: '100% 28px' }}
      >
        <p lang={langCode(entry.reviewLanguage)} className="line-clamp-4 text-pretty text-[15px] italic leading-7 text-cocoa-soft [font-family:theme(fontFamily.display)]">
          {previewOf(entry.body) || 'No review text yet.'}
        </p>
      </div>
      {entry.tags?.length > 0 && <p className="mt-2 truncate text-xs text-cocoa-muted">{entry.tags.slice(0, 3).map((t) => `#${t}`).join('  ')}</p>}
      <Byline entry={entry} />
      <Footer entry={entry} onOpen={onOpen} />
    </article>
  )
}

/** Polaroid: framed photo (first scrapbook photo, else the cover) with a handwritten caption. */
function Polaroid({ entry, th, owner, onOpen, className }) {
  return (
    <article className={cn(base, 'group rounded-3xl border p-4 pb-5', th.surface, th.edge, className)}>
      <div className="relative">
        <Tape th={th} className="-top-3 left-1/2 -translate-x-1/2 rotate-2" />
        <div className="-rotate-1 rounded-md bg-paper p-3 pb-4 shadow-soft transition-transform duration-300 group-hover:rotate-0">
          <Cover entry={entry} ratio="aspect-[5/4]" useFirstPhoto />
          <div className="mt-3 flex items-start justify-between gap-3">
            <p className="line-clamp-2 font-display text-lg italic leading-tight text-cocoa">{entry.content.title}</p>
            {owner && <StatusPill entry={entry} />}
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
            {entry.rating > 0 ? <Stars value={entry.rating} size={13} /> : <span className="text-xs text-cocoa-muted">Not rated</span>}
            <span className="text-xs text-cocoa-soft">{formatDate(entry.completedOn)}</span>
          </div>
        </div>
      </div>
      <Meta entry={entry} className="mt-4" />
      <Text entry={entry} />
      <Byline entry={entry} />
      <Footer entry={entry} onOpen={onOpen} />
    </article>
  )
}

/** Ticket stub with a perforated edge. */
function Ticket({ entry, th, owner, onOpen, className }) {
  return (
    <article className={cn(base, 'flex overflow-hidden rounded-2xl border', th.surface, th.edge, className)}>
      <div className={cn('relative flex w-[5.5rem] shrink-0 flex-col items-center gap-3 border-r-2 border-dashed p-3', th.edge)}>
        <Cover entry={entry} className="shadow-soft" />
        <p className="font-display text-2xl leading-none text-cocoa">{entry.rating ? entry.rating.toFixed(1) : '—'}</p>
        <span aria-hidden className="absolute -right-2 -top-2 h-4 w-4 rounded-full bg-ivory" />
        <span aria-hidden className="absolute -bottom-2 -right-2 h-4 w-4 rounded-full bg-ivory" />
      </div>
      <div className="min-w-0 flex-1 p-4">
        <TitleBlock entry={entry} owner={owner} />
        <Meta entry={entry} className="mt-2" />
        <Text entry={entry} clamp="line-clamp-3" />
        <Byline entry={entry} />
        <Footer entry={entry} onOpen={onOpen} />
      </div>
    </article>
  )
}

/** Postcard with an airmail edge, a stamp and a postmark. */
function Postcard({ entry, th, owner, onOpen, className }) {
  const c = entry.content
  return (
    <article className={cn(base, 'overflow-hidden rounded-2xl border bg-paper', th.edge, className)}>
      <div aria-hidden className="h-2" style={{ backgroundImage: `repeating-linear-gradient(135deg, ${th.line} 0 10px, #FFFDF9 10px 20px)` }} />
      <div className="p-5">
        <div className="flex items-start gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-cocoa-soft">
                Postcard{c.country ? ` from ${c.country}` : ''}
              </span>
              {owner && <StatusPill entry={entry} />}
            </div>
            <h4 className="mt-1 line-clamp-2 font-sans text-[15px] font-semibold leading-snug text-cocoa">{c.title}</h4>
            <div className="mt-1.5">
              {entry.rating > 0 ? <Stars value={entry.rating} size={13} /> : <span className="text-xs text-cocoa-muted">Not rated</span>}
            </div>
          </div>
          <div className="relative w-[4.25rem] shrink-0">
            <div className={cn('rotate-3 border-2 border-dashed bg-paper p-1', th.edge)}>
              <Cover entry={entry} />
            </div>
            <span
              aria-hidden
              className={cn('absolute -bottom-5 -left-6 grid h-12 w-12 -rotate-12 place-items-center rounded-full border-2 text-center text-[9px] font-semibold uppercase leading-tight text-cocoa-soft', th.edge, th.surface)}
            >
              {formatDate(entry.completedOn).split(' ').slice(0, 2).join(' ')}
            </span>
          </div>
        </div>
        <Meta entry={entry} className="mt-4" />
        <Text entry={entry} />
        <Byline entry={entry} />
        <Footer entry={entry} onOpen={onOpen} />
      </div>
    </article>
  )
}

const TEMPLATES_IMPL = { diary: Diary, polaroid: Polaroid, ticket: Ticket, postcard: Postcard }
