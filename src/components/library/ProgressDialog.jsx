import { useState } from 'react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import CoverArt from '../ui/CoverArt'
import Select from '../ui/Select'
import { Field, TextInput, Segmented, ProgressBar } from '../ui/Inputs'
import { useUserData } from '../../context/UserDataContext'
import { useToast } from '../../context/ToastContext'
import { STATUSES, defaultProgress, kindOf, percentOf, statusLabel } from '../../utils/library'
import { categoryLabel } from '../../utils/catalog'

const PRESETS = [
  { label: 'Not started', value: 0 },
  { label: '25%', value: 25 },
  { label: 'Halfway', value: 50 },
  { label: '75%', value: 75 },
  { label: 'Finished', value: 100 },
]

const toInt = (v) => Math.max(0, parseInt(v, 10) || 0)

/**
 * Update status + progress for one title.
 *  Books: track by pages or by percentage.
 *  Movies / series: viewing status, completion %, and an optional "where are you" note (S2 · E4).
 */
export default function ProgressDialog({ item, onClose }) {
  const { getEntry, actions } = useUserData()
  const toast = useToast()
  const entry = getEntry(item.id)
  const kind = kindOf(item)
  const isBook = kind === 'reading'

  const [status, setStatus] = useState(entry?.status ?? (isBook ? 'current' : 'current'))
  const [progress, setProgress] = useState(entry?.progress ?? defaultProgress())

  const patch = (p) => setProgress((cur) => ({ ...cur, ...p }))
  const pct = percentOf(progress)
  const pagesInvalid = progress.mode === 'pages' && progress.total > 0 && progress.current > progress.total

  const save = (e) => {
    e.preventDefault()
    if (pagesInvalid) return
    // Keep status and progress consistent before saving.
    let finalStatus = status
    if (pct >= 100) finalStatus = 'completed'
    else if (pct > 0 && finalStatus === 'want') finalStatus = 'current'
    actions.saveEntry(item.id, { status: finalStatus, progress })
    toast(finalStatus === 'completed' ? `Marked “${item.title}” as completed` : 'Progress saved')
    onClose()
  }

  return (
    <Modal
      open
      onClose={onClose}
      size="sm"
      title="Update progress"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" form="progress-form" disabled={pagesInvalid}>Save</Button>
        </>
      }
    >
      <form id="progress-form" onSubmit={save} className="space-y-6">
        <div className="flex items-center gap-4">
          <div className="w-14 shrink-0">
            <CoverArt compact kind={isBook ? 'book' : 'poster'} title={item.title} tone={item.tone} motif={item.motif} image={item.image} />
          </div>
          <div className="min-w-0">
            <h3 className="line-clamp-2 font-sans text-base font-semibold text-cocoa">{item.title}</h3>
            <p className="text-sm text-cocoa-soft">{categoryLabel(item.category)} · {item.language}</p>
          </div>
        </div>

        <Field label="Status">
          {(id) => (
            <Select
              id={id}
              label="Status"
              value={status}
              onChange={setStatus}
              options={STATUSES.map((s) => ({ id: s, label: statusLabel(s, kind) }))}
            />
          )}
        </Field>

        {isBook && (
          <div>
            <p className="mb-1.5 text-sm font-medium text-cocoa">Track by</p>
            <Segmented
              label="Track by"
              value={progress.mode}
              onChange={(mode) => patch({ mode })}
              options={[
                { id: 'pages', label: 'Pages' },
                { id: 'percent', label: 'Percentage' },
              ]}
            />
          </div>
        )}

        {isBook && progress.mode === 'pages' ? (
          <div className="grid grid-cols-2 gap-3">
            <Field label="Current page" error={pagesInvalid ? 'Can’t be past the last page.' : ''}>
              {(id) => <TextInput id={id} data-autofocus type="number" inputMode="numeric" min={0} value={progress.current || ''} placeholder="0" onChange={(e) => patch({ current: toInt(e.target.value) })} />}
            </Field>
            <Field label="Total pages">
              {(id) => <TextInput id={id} type="number" inputMode="numeric" min={0} value={progress.total || ''} placeholder="e.g. 320" onChange={(e) => patch({ total: toInt(e.target.value) })} />}
            </Field>
          </div>
        ) : (
          <Field label={isBook ? 'Percentage read' : 'How far along are you?'}>
            {(id) => (
              <div>
                <input
                  id={id}
                  data-autofocus
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={progress.percent}
                  onChange={(e) => patch({ percent: Number(e.target.value) })}
                  className="h-2 w-full cursor-pointer accent-cocoa"
                />
                <div className="mt-3 flex flex-wrap gap-2">
                  {PRESETS.map((p) => (
                    <button
                      key={p.value}
                      type="button"
                      onClick={() => patch({ percent: p.value })}
                      className="rounded-full border border-cocoa-line bg-paper px-3 py-1 text-xs font-medium text-cocoa-soft hover:border-blush-deep hover:text-cocoa"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </Field>
        )}

        {!isBook && (
          <Field label="Where are you? (optional)" hint="e.g. Season 2 · Episode 4, or “52 min left”">
            {(id) => <TextInput id={id} value={progress.note} maxLength={40} onChange={(e) => patch({ note: e.target.value })} />}
          </Field>
        )}

        <div>
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="text-cocoa-soft">Completion</span>
            <span className="font-display text-xl text-cocoa">{pct}%</span>
          </div>
          <ProgressBar value={pct} label="Completion" className="h-2.5" />
        </div>
      </form>
    </Modal>
  )
}
