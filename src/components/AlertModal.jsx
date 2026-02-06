import { useEffect, useRef } from 'react';

/**
 * AlertModal - A reusable modal for alerts and confirmations
 * 
 * @param {string} title - Modal title
 * @param {string} message - Modal message
 * @param {string} type - 'alert' (single OK button) or 'confirm' (Confirm/Cancel)
 * @param {string} confirmText - Text for confirm button (default: 'Confirm')
 * @param {string} confirmStyle - 'danger' or 'primary' (default: 'danger')
 * @param {function} onConfirm - Callback when confirmed (required for 'confirm' type)
 * @param {function} onClose - Callback when closed/cancelled
 */
export function AlertModal({ 
  title, 
  message, 
  type = 'alert',
  confirmText = 'Confirm',
  confirmStyle = 'danger',
  onConfirm, 
  onClose 
}) {
  const confirmButtonRef = useRef(null);
  const okButtonRef = useRef(null);

  // Focus the appropriate button when modal opens
  useEffect(() => {
    if (type === 'confirm' && confirmButtonRef.current) {
      confirmButtonRef.current.focus();
    } else if (okButtonRef.current) {
      okButtonRef.current.focus();
    }
  }, [type]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleConfirm = async () => {
    if (onConfirm) {
      await onConfirm();
    }
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content alert-modal" onClick={(e) => e.stopPropagation()}>
        <h3>{title}</h3>
        <p className="confirm-message">{message}</p>
        <div className="confirm-actions">
          {type === 'confirm' ? (
            <>
              <button
                ref={confirmButtonRef}
                className={`btn btn-${confirmStyle}`}
                onClick={handleConfirm}
              >
                {confirmText}
              </button>
              <button
                className="btn btn-secondary"
                onClick={onClose}
              >
                Cancel
              </button>
            </>
          ) : (
            <button
              ref={okButtonRef}
              className="btn btn-primary"
              onClick={onClose}
            >
              OK
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
