import { useMemo, useState } from 'react'
import { BarChart3, MessageSquare, NotebookPen, Plus, Search, Send, Sparkles, X } from 'lucide-react'
import { Avatar } from '../cards/ProfileCard'
import Button from '../ui/Button'
import CoverArt from '../ui/CoverArt'
import { Segmented, TextArea, TextInput, inputClass } from '../ui/Inputs'
import { LanguageSelect } from '../journal/ReviewEditor'
import { useLanguageDetect } from '../journal/useLanguageDetect'
import { useCommunity } from '../../context/useCommunity'
import { useUserData } from '../../context/UserDataContext'
import { useToast } from '../../context/ToastContext'
import { useReactions } from '../../context/useReactions'
import { filterCatalog } from '../../utils/catalog'
import { STATUS_META, formatDate } from '../../utils/journal'
import { uid } from '../../utils/community'
import { cn } from '../../utils/cn'

const KINDS = [
  { id: 'discussion', label: 'Discussion', icon: MessageSquare },
  { id: 'recommendation', label: 'Recommend', icon: Sparkles },
  { id: 'poll', label: 'Poll', icon: BarChart3 },
  { id: 'journal', label: 'Share journal', icon: NotebookPen },
]

/**
 * Create a post in a club: a discussion, a recommendation, a poll, or a shared journal entry.
 * The language is auto-detected as you type (change it any time) so readers see — and can
 * translate from — the original.
 */
export default function PostComposer({ club }) {
  const { actions, me } = useCommunity()
  const { journal } = useUserData()
  const toast = useToast()
  const reactions = useReactions()
  const [open, setOpen] = useState(false)
  const [kind, setKind] = useState('discussion')
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [item, setItem] = useState(null)
  const [options, setOptions] = useState(['', ''])
  const [entryId, setEntryId] = useState(null)
  const [error, setError] = useState('')
  const det = useLanguageDetect(`${title}\n${body}`)

  const shareable = useMemo(() => journal.filter((e) => e.status !== 'draft'), [journal])
  const reset = () => {
    setTitle(''); setBody(''); setItem(null); setOptions(['', '']); setEntryId(null); setError(''); det.reset(); setKind('discussion'); setOpen(false)
  }

  const submit = (e) => {
    e.preventDefault()
    const t = title.trim()
    const b = body.trim()
    const post = { id: uid('post'), clubId: club.id, memberId: 'me', type: kind, lang: det.lang, title: t, body: b, createdAt: Date.now(), baseLikes: 0, translations: {}, rec: null, poll: null, entry: null, comments: [] }
    if (kind === 'discussion') {
      if (t.length < 3) return setError('Give your discussion a title.')
      if (b.length < 10) return setError('Write a few words (at least 10 characters).')
    }
    if (kind === 'recommendation') {
      if (!item) return setError('Choose the title you’re recommending.')
      if (b.length < 10) return setError('Tell people why — at least 10 characters.')
      post.rec = { itemId: item.id, title: item.title }
      post.title = t || `Try ${item.title}`
    }
    if (kind === 'poll') {
      const opts = options.map((o) => o.trim()).filter(Boolean)
      if (t.length < 3) return setError('Ask your question.')
      if (opts.length < 2) return setError('Add at least two options.')
      post.poll = opts.map((label, i) => ({ id: `${post.id}-o${i}`, label, votes: 0 }))
    }
    if (kind === 'journal') {
      const entry = journal.find((x) => x.id === entryId)
      if (!entry) return setError('Choose a journal entry to share.')
      post.entry = structuredClone({ ...entry, id: `${post.id}-entry`, status: 'public', author: null })
      post.lang = entry.reviewLanguage
      post.translations = {}
    }
    actions('addPost', { post })
    reactions.afterPost(post)
    toast('Posted to the club')
    reset()
  }

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="flex w-full items-center gap-3 rounded-3xl bg-paper p-4 text-left shadow-soft transition-shadow hover:shadow-lift">
        <Avatar name={me.name} tone={me.tone} image={me.avatar} size="md" />
        <span className="flex-1 rounded-full bg-ivory-deep px-5 py-3 text-sm text-cocoa-soft">Share something with {club.name}…</span>
        <span className="hidden h-10 items-center gap-1.5 rounded-full bg-cocoa px-5 text-sm font-medium text-ivory sm:inline-flex"><Plus size={15} aria-hidden /> New post</span>
      </button>
    )
  }

  return (
    <form onSubmit={submit} aria-label="New post" className="space-y-4 rounded-3xl bg-paper p-5 shadow-soft sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <Segmented label="Post type" value={kind} onChange={(k) => { setKind(k); setError('') }} options={KINDS} className="max-w-full overflow-x-auto [&_button]:px-3" />
        <button type="button" onClick={reset} aria-label="Cancel post" className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-cocoa-soft hover:bg-ivory-deep"><X size={16} aria-hidden /></button>
      </div>

      {kind === 'journal' ? (
        <fieldset>
          <legend className="mb-2 text-sm font-medium text-cocoa">Pick one of your journal entries</legend>
          {shareable.length === 0 ? (
            <p className="text-sm text-cocoa-soft">You don’t have a finished journal entry yet — write one in My Journal first.</p>
          ) : (
            <ul className="grid max-h-60 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
              {shareable.map((e) => (
                <li key={e.id}>
                  <button type="button" role="radio" aria-checked={entryId === e.id} onClick={() => setEntryId(e.id)}
                    className={cn('flex w-full items-center gap-3 rounded-2xl border p-2.5 text-left', entryId === e.id ? 'border-cocoa bg-blush/40' : 'border-cocoa-line hover:border-blush-deep')}>
                    <span className="w-9 shrink-0"><CoverArt compact title={e.content.title} tone={e.content.tone} motif={e.content.motif} image={e.content.cover} /></span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-cocoa">{e.content.title}</span>
                      <span className="block truncate text-xs text-cocoa-soft">{STATUS_META[e.status].label} · {formatDate(e.completedOn)} · {e.reviewLanguage}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {entryId && journal.find((x) => x.id === entryId)?.status === 'private' && (
            <p className="mt-2 rounded-2xl bg-butter/50 px-4 py-2 text-xs text-cocoa">This entry is private. Sharing posts a <strong>copy</strong> to this club only — it stays private in your journal and on your profile.</p>
          )}
          <TextArea aria-label="Add a note (optional)" value={body} onChange={(e) => setBody(e.target.value)} placeholder="Add a note for the club (optional)…" rows={2} className="mt-3 min-h-16" maxLength={500} />
        </fieldset>
      ) : (
        <>
          {kind === 'recommendation' && <RecPicker item={item} onPick={setItem} />}
          <TextInput value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} aria-label={kind === 'poll' ? 'Poll question' : 'Post title'}
            placeholder={kind === 'poll' ? 'Ask a question…' : kind === 'recommendation' ? 'Headline (optional)' : 'Title'} className="font-display text-lg" />
          {kind === 'poll' ? (
            <div className="space-y-2">
              {options.map((o, i) => (
                <div key={i} className="flex gap-2">
                  <input value={o} onChange={(e) => setOptions(options.map((x, j) => (j === i ? e.target.value : x)))} maxLength={80} aria-label={`Option ${i + 1}`} placeholder={`Option ${i + 1}`} className={cn(inputClass, 'h-10')} />
                  {options.length > 2 && <button type="button" aria-label={`Remove option ${i + 1}`} onClick={() => setOptions(options.filter((_, j) => j !== i))} className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-cocoa-soft hover:bg-ivory-deep"><X size={15} aria-hidden /></button>}
                </div>
              ))}
              {options.length < 5 && <Button type="button" size="sm" variant="ghost" icon={Plus} onClick={() => setOptions([...options, ''])}>Add option</Button>}
            </div>
          ) : (
            <TextArea aria-label="Your post" value={body} onChange={(e) => setBody(e.target.value)} rows={4} maxLength={1500}
              placeholder={kind === 'recommendation' ? 'Why should the club read or watch it?' : 'What’s on your mind? Write in any language.'} />
          )}
        </>
      )}

      {error && <p role="alert" className="text-sm font-medium text-cocoa">⚠ {error}</p>}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {kind === 'journal' ? <span /> : <LanguageSelect value={det.lang} detected={det.detected} manual={det.manual} onChange={det.onChange} onAuto={det.onAuto} />}
        <div className="flex gap-2">
          <Button type="button" variant="ghost" onClick={reset}>Cancel</Button>
          <Button type="submit" icon={Send}>Post</Button>
        </div>
      </div>
    </form>
  )
}

function RecPicker({ item, onPick }) {
  const [q, setQ] = useState('')
  const results = useMemo(() => (q.trim() ? filterCatalog({ q, sort: 'popular' }).slice(0, 5) : []), [q])
  if (item) {
    return (
      <div className="flex items-center gap-3 rounded-2xl bg-ivory-deep/70 p-3">
        <div className="w-10 shrink-0"><CoverArt compact title={item.title} tone={item.tone} motif={item.motif} image={item.image} /></div>
        <p className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-cocoa">{item.title}</span><span className="block text-xs text-cocoa-soft">{item.language} · {item.year}</span></p>
        <Button type="button" size="sm" variant="ghost" onClick={() => onPick(null)}>Change</Button>
      </div>
    )
  }
  return (
    <div>
      <div className="relative">
        <Search size={15} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-cocoa-soft" aria-hidden />
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search a title to recommend" placeholder="Search a book, film or drama to recommend…" className={cn(inputClass, 'h-10 pl-10 [&::-webkit-search-cancel-button]:hidden')} />
      </div>
      {results.length > 0 && (
        <ul className="mt-2 grid gap-1.5">
          {results.map((r) => (
            <li key={r.id}>
              <button type="button" onClick={() => onPick(r)} className="flex w-full items-center gap-3 rounded-xl px-2 py-1.5 text-left hover:bg-blush/40">
                <span className="w-7 shrink-0"><CoverArt compact title={r.title} tone={r.tone} motif={r.motif} image={r.image} /></span>
                <span className="min-w-0 truncate text-sm text-cocoa">{r.title} <span className="text-cocoa-soft">· {r.language} · {r.year}</span></span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
