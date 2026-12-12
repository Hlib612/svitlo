import { useEffect, type ReactNode } from 'react';
import './Modal.css';

type ModalProps = {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
};

export function Modal({ isOpen, onClose, title, children, footer }: ModalProps) {
  // Закриття вікна по клавіші Escape
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="sp-modal-backdrop" onClick={onClose}>
      <div
        className="sp-modal"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="sp-modal__header">
          <h2 className="sp-modal__title">{title}</h2>
          <button
            type="button"
            className="sp-modal__close"
            onClick={onClose}
            aria-label="Закрити вікно"
          >
            ✕
          </button>
        </div>

        <div className="sp-modal__body">{children}</div>

        {footer && <div className="sp-modal__footer">{footer}</div>}
      </div>
    </div>
  );
}
