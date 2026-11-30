import { useEffect, useId, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { format_text } from '../../shared/utils/format_text';
import { lock_background, unlock_background } from '../../shared/utils/dialog_lock';
import { IconButton } from './icon_button';
import { Row } from './row';

interface ModalProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  size?: 'normal' | 'wide';
  dismissible?: boolean;
}

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function Modal({ open, title, onClose, children, footer, size = 'normal', dismissible = true }: ModalProps) {
  const title_id = useId();
  const panel_ref = useRef<HTMLDivElement>(null);
  const close_ref = useRef(onClose);
  close_ref.current = onClose;

  useEffect(() => {
    if (!open) return undefined;
    const previous = document.activeElement as HTMLElement | null;
    lock_background();
    const panel = panel_ref.current;
    const first_field = panel?.querySelector<HTMLElement>('.modal_body input, .modal_body select, .modal_body textarea');
    (first_field ?? panel?.querySelector<HTMLElement>(FOCUSABLE) ?? panel)?.focus();

    const on_key = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && dismissible && !event.defaultPrevented) {
        event.stopPropagation();
        close_ref.current();
        return;
      }
      if (event.key !== 'Tab' || !panel) return;
      const items = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', on_key);
    return () => {
      document.removeEventListener('keydown', on_key);
      unlock_background();
      previous?.focus?.();
    };
  }, [open, dismissible]);

  if (!open) return null;
  return createPortal(
    <div className="modal_backdrop" onMouseDown={(event) => { if (dismissible && event.target === event.currentTarget) onClose(); }}>
      <div ref={panel_ref} className="modal_panel" data-size={size} role="dialog" aria-modal="true" aria-labelledby={title_id} tabIndex={-1}>
        <div className="modal_head">
          <h2 id={title_id} className="modal_title">{format_text(title)}</h2>
          {dismissible ? <IconButton icon="close" label="Close" onClick={onClose} /> : null}
        </div>
        <div className="modal_body">{children}</div>
        {footer ? <div className="modal_foot"><Row justify="between">{footer}</Row></div> : null}
      </div>
    </div>,
    document.body,
  );
}
