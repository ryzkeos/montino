import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { format_text } from "../../shared/utils/format_text";
import { IconButton } from "./icon_button";
import { Row } from "./row";
import { pop_modal, push_modal, use_is_top_modal } from "./modal_stack";

interface ModalProps {
  open: boolean;
  title: string;
  on_close: () => void;
  children: ReactNode;
  footer?: ReactNode;
  wide?: boolean;
  raw_title?: boolean;
}

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export const Modal = ({ open, title, on_close, children, footer, wide = false, raw_title = false }: ModalProps) => {
  const [modal_id, set_modal_id] = useState<number | null>(null);
  const is_top = use_is_top_modal(modal_id);
  const dialog = useRef<HTMLDivElement>(null);
  const close_ref = useRef(on_close);
  close_ref.current = on_close;
  const title_id = useId();
  const trigger_ref = useRef<HTMLElement | null>(null);
  if (open && trigger_ref.current === null) trigger_ref.current = document.activeElement as HTMLElement | null;

  useEffect(() => {
    if (!open) return;
    const id = push_modal();
    set_modal_id(id);
    window.setTimeout(() => {
      const first = dialog.current?.querySelector<HTMLElement>("input, select, textarea");
      (first ?? dialog.current?.querySelector<HTMLElement>(FOCUSABLE))?.focus();
    }, 0);
    return () => {
      pop_modal(id);
      set_modal_id(null);
      trigger_ref.current?.focus?.();
      trigger_ref.current = null;
    };
  }, [open]);

  useEffect(() => {
    if (dialog.current?.parentElement) dialog.current.parentElement.inert = modal_id !== null && !is_top;
  }, [is_top, modal_id]);

  if (!open) return null;

  const on_key_down = (event: React.KeyboardEvent) => {
    if (event.key === "Escape") {
      if (event.defaultPrevented) return;
      event.stopPropagation();
      close_ref.current();
      return;
    }
    if (event.key !== "Tab" || !dialog.current) return;
    const items = Array.from(dialog.current.querySelectorAll<HTMLElement>(FOCUSABLE));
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

  return createPortal(
    <div className="modal_backdrop" onMouseDown={(event) => event.target === event.currentTarget && on_close()} onKeyDown={on_key_down}>
      <div ref={dialog} className={`modal${wide ? " modal_wide" : ""}`} role="dialog" aria-modal="true" aria-labelledby={title_id}>
        <div className="modal_head">
          <h2 id={title_id} className="modal_title">{raw_title ? title : format_text(title)}</h2>
          <IconButton icon="close" label="Close" onClick={on_close} />
        </div>
        <div className="modal_body">{children}</div>
        {footer ? <div className="modal_footer"><Row justify="between">{footer}</Row></div> : null}
      </div>
    </div>,
    document.body
  );
};
