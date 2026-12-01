import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import SaveDialog from '../components/library/SaveDialog'
import ProgressDialog from '../components/library/ProgressDialog'
import ReviewEditor from '../components/journal/ReviewEditor'
import ReviewReader from '../components/journal/ReviewReader'
import { useUserData } from './UserDataContext'
import { useToast } from './ToastContext'
import { useReactions } from './useReactions'

const DialogsContext = createContext(null)

/**
 * Hosts the app-wide dialogs so any card or page can open them:
 *   const { openSave, openProgress, openReview, openEditor } = useDialogs()
 *   openSave(item)                       // add to library / change status / collections
 *   openProgress(item)                   // update status + progress
 *   openReview(entryOrId, { translate, readOnly }) // read a review (translate: open the Translate panel; readOnly: hide owner actions)
 *   openEditor({ entryId?, item?, type? })  // write a new review, or edit one (entryId)
 */
export function DialogsProvider({ children }) {
  const { journal, actions } = useUserData()
  const toast = useToast()
  const reactions = useReactions()
  const [saveItem, setSaveItem] = useState(null)
  const [progressItem, setProgressItem] = useState(null)
  const [reader, setReader] = useState(null) // { ref: id | entry, translate, readOnly }
  const [editor, setEditor] = useState(null) // { entryId?, initial? }

  const openSave = useCallback((item) => setSaveItem(item), [])
  const openProgress = useCallback((item) => {
    setSaveItem(null)
    setProgressItem(item)
  }, [])
  const openReview = useCallback((ref, opts = {}) => setReader({ ref, translate: Boolean(opts.translate), readOnly: Boolean(opts.readOnly) }), [])
  const openEditor = useCallback((opts = {}) => {
    setReader(null)
    setEditor({ entryId: opts.entryId, initial: opts.item || opts.type ? { item: opts.item, type: opts.type } : undefined })
  }, [])
  const closeReader = useCallback(() => setReader(null), [])
  const closeEditor = useCallback(() => setEditor(null), [])

  const value = useMemo(() => ({ openSave, openProgress, openReview, openEditor }), [openSave, openProgress, openReview, openEditor])

  // Resolve what the dialogs show from live state, so edits/privacy changes appear immediately.
  const refId = reader && (typeof reader.ref === 'string' ? reader.ref : reader.ref.id)
  const ownReview = refId ? journal.find((e) => e.id === refId) : null
  const readerEntry = reader ? ownReview ?? (typeof reader.ref === 'object' ? reader.ref : null) : null
  const editing = editor?.entryId ? journal.find((e) => e.id === editor.entryId) : null

  const saveReview = (entry, mode) => {
    const prev = journal.find((e) => e.id === entry.id)
    const wasNew = !prev
    if (entry.status === 'public' && prev?.status !== 'public') reactions.afterReview(entry)
    actions.saveJournalEntry(entry)
    setEditor(null)
    toast(
      mode === 'draft'
        ? 'Draft saved'
        : entry.status === 'public'
          ? 'Published to your profile'
          : wasNew
            ? 'Saved to your journal'
            : 'Entry updated',
    )
  }

  return (
    <DialogsContext.Provider value={value}>
      {children}
      {saveItem && <SaveDialog key={saveItem.id} item={saveItem} onClose={() => setSaveItem(null)} onOpenProgress={openProgress} />}
      {progressItem && <ProgressDialog key={progressItem.id} item={progressItem} onClose={() => setProgressItem(null)} />}
      {readerEntry && (
        <ReviewReader
          key={readerEntry.id}
          entry={readerEntry}
          own={Boolean(ownReview) && !reader.readOnly}
          translateOpen={reader.translate}
          onClose={closeReader}
          onEdit={() => openEditor({ entryId: readerEntry.id })}
          onDelete={() => {
            actions.deleteJournalEntry(readerEntry.id)
            setReader(null)
            toast('Entry deleted')
          }}
          onSetStatus={(status) => {
            actions.saveJournalEntry({ ...ownReview, status })
            toast(status === 'public' ? 'Published to your profile' : 'Now private')
          }}
        />
      )}
      {editor && (editor.entryId ? editing : true) && (
        <ReviewEditor key={editing?.id ?? 'new'} entry={editing ?? undefined} initial={editor.initial} onClose={closeEditor} onSave={saveReview} />
      )}
    </DialogsContext.Provider>
  )
}

export const useDialogs = () => useContext(DialogsContext)
