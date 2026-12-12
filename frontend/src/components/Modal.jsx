import { useEffect, useRef } from 'react';

export function Modal({
  isOpen,
  onClose,
  id = 'bn-modal',
  title = '',
  children,
  footer = null,
  closeButtonId = `${id}-close`
}) {
  const closeBtnRef = useRef(null);
  const previousFocusRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    previousFocusRef.current = document.activeElement;
    const focusTimer = setTimeout(() => {
      if (closeBtnRef.current) {
        closeBtnRef.current.focus();
      }
    }, 20);

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose?.();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      clearTimeout(focusTimer);
      document.removeEventListener('keydown', handleKeyDown);
      if (previousFocusRef.current && typeof previousFocusRef.current.focus === 'function') {
        try {
          previousFocusRef.current.focus();
        } catch (e) {
          // ignore focus restore failure
        }
      }
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div id={id} className="bn-modal-backdrop active" onClick={() => onClose?.()}>
      <div
        className="bn-modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${id}-title`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bn-modal-header">
          <h3 id={`${id}-title`}>{title}</h3>
          <button
            ref={closeBtnRef}
            type="button"
            className="bn-modal-close"
            id={closeButtonId}
            aria-label="Close dialog"
            onClick={() => onClose?.()}
          >
            &times;
          </button>
        </div>
        <div className="bn-modal-body">{children}</div>
        {footer && <div className="bn-modal-footer">{footer}</div>}
      </div>
    </div>
  );
}
