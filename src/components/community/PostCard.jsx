import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BarChart3, Bookmark, Check, Heart, Languages, MessageCircle, NotebookPen, Send, Share2, Sparkles, Trash2 } from 'lucide-react'
import { Avatar } from '../cards/ProfileCard'
import Button from '../ui/Button'
import CoverArt from '../ui/CoverArt'
import { Badge } from '../ui/Chip'
import { Stars } from '../ui/Stars'
import { inputClass } from '../ui/Inputs'
import TranslatePanel from '../journal/TranslatePanel'
import JournalCard from '../journal/JournalCard'
import { LanguageSelect } from '../journal/ReviewEditor'
import { useLanguageDetect } from '../journal/useLanguageDetect'
import { useCommunity } from '../../context/useCommunity'
import { useDialogs } from '../../context/DialogsContext'
import { useToast } from '../../context/ToastContext'
import { CATALOG_BY_ID, categoryLabel, findItem } from '../../utils/catalog'
import { bodyParagraphs } from '../../utils/journal'
import { langCode } from '../../utils/language'
import { timeAgo, translatable, uid } from '../../utils/community'
import { translateReview, translationInfo } from '../../services/translation'
import { storage } from '../../services/storage'
import { TONES } from '../../utils/tones'
import { cn } from '../../utils/cn'

const TYPE_META = {
  discussion: null,
  recommendation: { label: 'Recommendation', icon: Sparkles },
  poll: { label: 'Poll', icon: BarChart3 },
  journal: { label: 'Shared journal entry', icon: NotebookPen },
}

/**
 * One post in a club feed: discussion, recommendation, poll or shared journal entry.
 * Shows the ORIGINAL language clearly, offers the Phase 4 Translate panel (original is kept),
 * likes, comments (each translatable) and — for the author — delete.
 */
export default function PostCard({ post, showClub = false, className }) {
  const { actions, me, communityState } = useCommunity()
  const savedPost = (communityState.savedPosts ?? []).includes(post.id)
  const { openSave, openReview } = useDialogs()
  const toast = useToast()
  const [showTranslate, setShowTranslate] = useState(false)
  const [tr, setTr] = useState({ view: 'original', translation: null, target: null })
  const [showComments, setShowComments] = useState(false)
  const [confirming, setConfirming] = useState(false)

  const translated = tr.view === 'translated' && tr.translation
  const text = translated ? { title: tr.translation.reviewTitle, body: tr.translation.body } : { title: post.title, body: post.body }
  const lang = translated ? langCode(tr.target) : langCode(post.lang)
  const meta = TYPE_META[post.type]
  const item = post.rec ? CATALOG_BY_ID[post.rec.itemId] ?? findItem(post.rec.title) : null

  const share = async () => {
    const url = `${window.location.origin}/community/${post.club.id}#post-${post.id}`
    try {
      await navigator.clipboard.writeText(url)
      toast('Link copied')
    } catch {
      toast('Couldn’t copy — the link is in the address bar after opening the post')
    }
  }

  return (
    <article id={`post-${post.id}`} className={cn('scroll-mt-28 rounded-3xl bg-paper p-5 shadow-soft sm:p-6', className)}>
      <header className="flex items-start gap-3">
        <Avatar name={post.author.name} tone={post.author.tone} image={post.author.avatar} size="md" />
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-x-2 text-sm">
            {post.author.you ? <span className="font-semibold text-cocoa">{post.author.name} (you)</span> : <Link to={`/u/${post.author.username}`} className="font-semibold text-cocoa underline-offset-2 hover:underline">{post.author.name}</Link>}
            <span className="text-cocoa-soft">@{post.author.username}{post.author.place ? ` · ${post.author.place}` : ''}</span>
          </p>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-cocoa-soft">
            <time>{timeAgo(post.createdAt)}</time>
            {showClub && <Link to={`/community/${post.club.id}`} className="underline underline-offset-2">{post.club.name}</Link>}
          </p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1.5">
          <Badge tone="lavender" icon={Languages} title="Language this was written in">{post.lang}</Badge>
          {meta && <Badge tone={post.club.tone} icon={meta.icon}>{meta.label}</Badge>}
        </div>
      </header>

      {translated && <p className="mt-3 text-xs font-medium text-cocoa-soft">Translated from {post.lang} to {tr.target} — switch back to the original in the translate panel below</p>}

      {(text.title || text.body) && (
        <div lang={lang} className="mt-4">
          {text.title && <h3 className="text-pretty text-xl leading-snug text-cocoa sm:text-2xl">{text.title}</h3>}
          {text.body && (
            <div className={cn('space-y-3 text-pretty text-[15px] leading-7 text-cocoa-soft', text.title && 'mt-2')}>
              {bodyParagraphs(text.body).map((p, i) => <p key={i}>{p}</p>)}
            </div>
          )}
        </div>
      )}

      {post.type === 'recommendation' && item && (
        <div className={cn('mt-4 flex items-center gap-4 rounded-2xl p-3', TONES[item.tone].bg, 'bg-opacity-60')}>
          <div className="w-14 shrink-0"><CoverArt compact kind={item.category === 'book' ? 'book' : 'poster'} title={item.title} tone={item.tone} motif={item.motif} image={item.image} /></div>
          <div className="min-w-0 flex-1">
            <p className="line-clamp-1 font-semibold text-cocoa">{item.title}</p>
            <p className="text-xs text-cocoa-soft">{categoryLabel(item.category)} · {item.language} · {item.year}</p>
            <Stars value={item.rating} size={12} className="mt-1" />
          </div>
          <Button size="sm" variant="outline" icon={Bookmark} onClick={() => openSave(item)} aria-label={`Save ${item.title}`}>Save</Button>
        </div>
      )}

      {post.type === 'poll' && post.poll && <Poll post={post} />}

      {post.type === 'journal' && post.entry && (
        <div className="mt-4 rounded-3xl bg-ivory-deep/60 p-3 sm:p-4">
          <JournalCard entry={post.entry} onOpen={(e, o) => openReview(e, { ...o, readOnly: true })} />
        </div>
      )}

      {showTranslate && <div className="mt-4"><TranslatePanel entry={translatable(post)} onChange={setTr} /></div>}

      <footer className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-cocoa-line pt-3">
        <ActionButton active={post.liked} icon={Heart} label={`${post.liked ? 'Unlike' : 'Like'} post`} onClick={() => actions('like', { id: post.id })} fill>
          {post.likes}
        </ActionButton>
        <ActionButton active={showComments} icon={MessageCircle} label={`${showComments ? 'Hide' : 'Show'} ${post.comments.length} comments`} onClick={() => setShowComments((v) => !v)}>
          {post.comments.length}
        </ActionButton>
        <ActionButton active={showTranslate} icon={Languages} label={showTranslate ? 'Hide translation' : 'Translate post'} onClick={() => setShowTranslate((v) => !v)}>
          Translate
        </ActionButton>
        <ActionButton icon={Share2} label="Copy link to post" onClick={share}>Share</ActionButton>
        <ActionButton active={savedPost} icon={Bookmark} fill label={savedPost ? 'Remove from saved discussions' : 'Save discussion'} onClick={() => { actions('toggleSavePost', { id: post.id }); toast(savedPost ? 'Removed from saved discussions' : 'Saved to your discussions') }}>{savedPost ? 'Saved' : 'Save'}</ActionButton>
        {post.own && (
          confirming ? (
            <span className="ml-auto flex items-center gap-2 text-sm">
              Delete this post?
              <Button size="sm" variant="ghost" onClick={() => setConfirming(false)}>Keep</Button>
              <Button size="sm" onClick={() => { actions('deletePost', { id: post.id }); toast('Post deleted') }}>Delete</Button>
            </span>
          ) : (
            <ActionButton icon={Trash2} label="Delete post" onClick={() => setConfirming(true)} className="ml-auto">Delete</ActionButton>
          )
        )}
      </footer>

      {showComments && <Comments post={post} me={me} />}
    </article>
  )
}

function ActionButton({ icon: Icon, active, fill, label, children, className, ...rest }) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active}
      className={cn('inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-sm font-medium transition-colors', active ? 'bg-blush text-cocoa' : 'text-cocoa-soft hover:bg-ivory-deep hover:text-cocoa', className)}
      {...rest}
    >
      <Icon size={16} className={cn(active && fill && 'fill-blush-deep text-blush-deep')} aria-hidden /> {children}
    </button>
  )
}

/** Poll: vote once (you can change your vote); results show after voting. */
function Poll({ post }) {
  const { actions } = useCommunity()
  const toast = useToast()
  const { options, total, myVote } = post.poll
  return (
    <div className="mt-4 space-y-2" role="radiogroup" aria-label="Poll options">
      {options.map((o) => {
        const pct = total ? Math.round((o.votes / total) * 100) : 0
        const mine = myVote === o.id
        return (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={mine}
            onClick={() => { actions('vote', { postId: post.id, optionId: o.id }); if (!myVote) toast('Vote counted') }}
            className={cn('relative flex w-full items-center justify-between gap-3 overflow-hidden rounded-2xl border px-4 py-3 text-left text-sm transition-colors', mine ? 'border-cocoa' : 'border-cocoa-line hover:border-blush-deep')}
          >
            {myVote && <span aria-hidden className={cn('absolute inset-y-0 left-0', mine ? TONES[post.club.tone].bg : 'bg-ivory-deep')} style={{ width: `${pct}%` }} />}
            <span className="relative flex items-center gap-2 font-medium text-cocoa">{mine && <Check size={14} aria-hidden />}{o.label}</span>
            {myVote && <span className="relative shrink-0 text-xs text-cocoa-soft">{pct}% · {o.votes}</span>}
          </button>
        )
      })}
      <p className="text-xs text-cocoa-soft">{total.toLocaleString()} votes{myVote ? ' · tap another option to change yours' : ' · vote to see results'}</p>
    </div>
  )
}

/* ——— comments ——— */

function Comments({ post, me }) {
  const { actions } = useCommunity()
  const toast = useToast()
  const [text, setText] = useState('')
  const det = useLanguageDetect(text)
  const submit = (e) => {
    e.preventDefault()
    const body = text.trim()
    if (!body) return
    actions('addComment', { postId: post.id, comment: { id: uid('cm'), memberId: 'me', lang: det.lang, body, createdAt: Date.now() } })
    setText('')
    det.reset()
    toast('Comment posted')
  }
  return (
    <div className="mt-4 space-y-4">
      {post.comments.length === 0 && <p className="text-sm text-cocoa-soft">No comments yet — start the conversation.</p>}
      <ul className="space-y-4">
        {post.comments.map((c) => (
          <li key={c.id} className="flex gap-3">
            <Avatar name={c.author.name} tone={c.author.tone} image={c.author.avatar} size="sm" />
            <div className="min-w-0 flex-1 rounded-2xl bg-ivory-deep/60 px-4 py-3">
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-cocoa-soft">
                <span className="text-sm font-semibold text-cocoa">{c.author.name}{c.author.you && ' (you)'}</span>
                <span>{timeAgo(c.createdAt)}</span>
                <Badge tone="lavender" icon={Languages} className="px-2 py-0.5 text-[11px]">{c.lang}</Badge>
                {c.author.you && (
                  <button type="button" onClick={() => actions('deleteComment', { postId: post.id, id: c.id })} className="ml-auto underline underline-offset-2 hover:text-cocoa">Delete</button>
                )}
              </p>
              <CommentText c={c} />
            </div>
          </li>
        ))}
      </ul>
      <form onSubmit={submit} className="space-y-2">
        <div className="flex items-start gap-3">
          <Avatar name={me.name} tone={me.tone} image={me.avatar} size="sm" />
          <div className="flex min-w-0 flex-1 gap-2">
            <input value={text} onChange={(e) => setText(e.target.value)} maxLength={600} placeholder="Add a comment — in any language…" aria-label="Write a comment" className={cn(inputClass, 'h-10')} />
            <Button type="submit" size="md" icon={Send} disabled={!text.trim()} aria-label="Post comment">Post</Button>
          </div>
        </div>
        {text.trim() && <div className="pl-12"><LanguageSelect value={det.lang} detected={det.detected} manual={det.manual} onChange={det.onChange} onAuto={det.onAuto} /></div>}
      </form>
    </div>
  )
}

/** A comment with an inline translate toggle (target = the language last chosen in a Translate panel). */
function CommentText({ c }) {
  const target = storage.get('pref:translateTo', 'English')
  const [state, setState] = useState('idle') // idle | loading | done | none
  const [out, setOut] = useState(null)
  const [show, setShow] = useState(false)
  const info = translationInfo()

  const run = async () => {
    setState('loading')
    try {
      setOut(await translateReview(translatable(c), target))
      setState('done')
      setShow(true)
    } catch {
      setState('none')
    }
  }
  return (
    <div className="mt-1">
      <p lang={show && out ? langCode(target) : langCode(c.lang)} className="text-pretty text-[15px] leading-6 text-cocoa">{show && out ? out.body : c.body}</p>
      {c.lang !== target && (
        <p className="mt-1.5 text-xs text-cocoa-soft">
          {state === 'idle' && <button type="button" onClick={run} className="inline-flex items-center gap-1 font-medium underline underline-offset-2 hover:text-cocoa"><Languages size={12} aria-hidden /> Translate to {target}</button>}
          {state === 'loading' && 'Translating…'}
          {state === 'none' && `No ${info.demo ? 'sample ' : ''}translation to ${target} for this comment.`}
          {state === 'done' && (
            <>
              {show ? `Translated from ${c.lang} to ${target}${info.demo ? ' · sample translation' : ''} · ` : 'Original shown · '}
              <button type="button" onClick={() => setShow((v) => !v)} className="font-medium underline underline-offset-2 hover:text-cocoa">{show ? 'Show original' : 'Show translation'}</button>
            </>
          )}
        </p>
      )}
    </div>
  )
}
