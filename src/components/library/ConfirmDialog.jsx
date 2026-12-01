import Modal from '../ui/Modal'
import Button from '../ui/Button'

/** Simple "are you sure?" dialog for destructive actions. */
export default function ConfirmDialog({ open, onClose, onConfirm, title, message, confirmLabel = 'Delete' }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      size="sm"
      title={title}
      footer={
        <>
          <Button variant="ghost" onClick={onClose} data-autofocus>Cancel</Button>
          <Button onClick={onConfirm}>{confirmLabel}</Button>
        </>
      }
    >
      <p className="text-[15px] text-cocoa-soft">{message}</p>
    </Modal>
  )
}
