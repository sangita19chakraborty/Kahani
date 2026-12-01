import { useState } from 'react'
import { Lock, Globe } from 'lucide-react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import { Field, TextInput, TextArea, Segmented } from '../ui/Inputs'
import { TONE_ORDER, TONES } from '../../utils/tones'
import { cn } from '../../utils/cn'

/**
 * Create or edit a collection (name, description, visibility, colour).
 * `collection` present → edit mode. onSubmit receives the cleaned values.
 */
export default function CollectionFormDialog({ open, onClose, collection, onSubmit }) {
  const editing = !!collection
  const [name, setName] = useState(collection?.name ?? '')
  const [description, setDescription] = useState(collection?.description ?? '')
  const [visibility, setVisibility] = useState(collection?.visibility ?? 'private')
  const [tone, setTone] = useState(collection?.tone ?? 'lavender')
  const [error, setError] = useState('')

  const submit = (e) => {
    e.preventDefault()
    if (!name.trim()) return setError('Give your collection a name.')
    onSubmit({ name: name.trim(), description: description.trim(), visibility, tone })
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="sm"
      title={editing ? 'Edit collection' : 'New collection'}
      description={editing ? undefined : 'Group books, films and series however you like.'}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" form="collection-form">{editing ? 'Save changes' : 'Create collection'}</Button>
        </>
      }
    >
      <form id="collection-form" onSubmit={submit} className="space-y-5">
        <Field label="Name" error={error}>
          {(id) => (
            <TextInput
              id={id}
              data-autofocus
              value={name}
              maxLength={60}
              placeholder="e.g. Comfort Movies"
              onChange={(e) => {
                setName(e.target.value)
                setError('')
              }}
            />
          )}
        </Field>
        <Field label="Description (optional)">
          {(id) => <TextArea id={id} value={description} maxLength={140} placeholder="What ties these together?" onChange={(e) => setDescription(e.target.value)} className="min-h-20" />}
        </Field>
        <div>
          <p className="mb-1.5 text-sm font-medium text-cocoa">Visibility</p>
          <Segmented
            label="Visibility"
            value={visibility}
            onChange={setVisibility}
            options={[
              { id: 'private', label: 'Private', icon: Lock },
              { id: 'public', label: 'Public', icon: Globe },
            ]}
          />
          <p className="mt-1.5 text-xs text-cocoa-soft">
            {visibility === 'public' ? 'Shown on your profile for anyone to see.' : 'Only you can see this collection.'}
          </p>
        </div>
        <div>
          <p className="mb-2 text-sm font-medium text-cocoa">Colour</p>
          <div className="flex gap-2" role="radiogroup" aria-label="Collection colour">
            {TONE_ORDER.map((t) => (
              <button
                key={t}
                type="button"
                role="radio"
                aria-checked={tone === t}
                aria-label={t}
                onClick={() => setTone(t)}
                className={cn('h-9 w-9 rounded-full border-2 transition-transform', TONES[t].bg, tone === t ? 'scale-110 border-cocoa' : 'border-paper')}
              />
            ))}
          </div>
        </div>
      </form>
    </Modal>
  )
}
