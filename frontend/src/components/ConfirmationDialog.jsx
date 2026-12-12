import { Modal } from './Modal';

export function ConfirmationDialog({
  isOpen,
  title = 'Confirm Action',
  message = 'Are you sure?',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  loading = false,
  onConfirm,
  onCancel
}) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onCancel}
      id="bn-confirm-modal"
      title={title}
      closeButtonId="confirm-cancel-x"
      footer={
        <>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            id="confirm-btn-cancel"
            onClick={onCancel}
            disabled={loading}
          >
            {cancelText}
          </button>
          <button
            type="button"
            className={`btn btn-primary btn-sm ${loading ? 'btn-loading' : ''}`}
            id="confirm-btn-ok"
            onClick={onConfirm}
            disabled={loading}
          >
            {confirmText}
          </button>
        </>
      }
    >
      <p>{message}</p>
    </Modal>
  );
}
