import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { class_names } from '../../shared/utils/class_names';
import { format_text } from '../../shared/utils/format_text';
import { lock_background, unlock_background } from '../../shared/utils/dialog_lock';

interface PopoverProps {
  open: boolean;
  anchor_ref: RefObject<HTMLElement | null>;
  on_close: (restore_focus: boolean) => void;
  label: string;
  children: ReactNode;
}

const FOCUSABLE = 'button:not([disabled]), select:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';
const SHEET_QUERY = '(max-width: 40rem)';
const EDGE_GAP = 8;
const ANCHOR_GAP = 4;

export function Popover({ open, anchor_ref, on_close, label, children }: PopoverProps) {
  const panel_ref = useRef<HTMLDivElement>(null);
  const close_ref = useRef(on_close);
  const focused_ref = useRef(false);
  close_ref.current = on_close;
  const [sheet, set_sheet] = useState(false);
  const [style, set_style] = useState<CSSProperties>({ visibility: 'hidden' });

  useLayoutEffect(() => {
    if (!open) return undefined;
    const media = window.matchMedia(SHEET_QUERY);
    const place = () => {
      const panel = panel_ref.current;
      const anchor = anchor_ref.current;
      set_sheet(media.matches);
      if (media.matches) {
        set_style({});
        return;
      }
      if (!panel || !anchor) return;
      const rect = anchor.getBoundingClientRect();
      const width = panel.offsetWidth;
      const height = panel.offsetHeight;
      const left = Math.min(Math.max(EDGE_GAP, rect.left), Math.max(EDGE_GAP, window.innerWidth - width - EDGE_GAP));
      const space_below = window.innerHeight - rect.bottom - EDGE_GAP;
      const space_above = rect.top - EDGE_GAP;
      const flip = height > space_below && space_above > space_below;
      const top = flip ? Math.max(EDGE_GAP, rect.top - height - ANCHOR_GAP) : rect.bottom + ANCHOR_GAP;
      set_style({ top, left, visibility: 'visible' });
    };
    place();
    const observer = new ResizeObserver(place);
    if (panel_ref.current) observer.observe(panel_ref.current);
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    media.addEventListener('change', place);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
      media.removeEventListener('change', place);
    };
  }, [open, anchor_ref]);

  useEffect(() => {
    if (!open) return undefined;
    const on_pointer = (event: PointerEvent) => {
      const target = event.target as Node;
      if (panel_ref.current?.contains(target) || anchor_ref.current?.contains(target)) return;
      close_ref.current(false);
    };
    const on_key = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        close_ref.current(true);
        return;
      }
      if (event.key !== 'Tab' || !panel_ref.current) return;
      const items = Array.from(panel_ref.current.querySelectorAll<HTMLElement>(FOCUSABLE));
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
    document.addEventListener('pointerdown', on_pointer);
    document.addEventListener('keydown', on_key, true);
    return () => {
      document.removeEventListener('pointerdown', on_pointer);
      document.removeEventListener('keydown', on_key, true);
    };
  }, [open, anchor_ref]);

  const ready = sheet || style.visibility === 'visible';

  useEffect(() => {
    if (!open) {
      focused_ref.current = false;
      return;
    }
    if (!ready || focused_ref.current) return;
    focused_ref.current = true;
    const panel = panel_ref.current;
    (panel?.querySelector<HTMLElement>('[data-autofocus]') ?? panel)?.focus();
  }, [open, ready]);

  useEffect(() => {
    if (!open || !sheet) return undefined;
    lock_background();
    return unlock_background;
  }, [open, sheet]);

  if (!open) return null;
  return createPortal(
    <>
      {sheet ? <div className="popover_backdrop" /> : null}
      <div ref={panel_ref} className={class_names('popover_panel', sheet && 'popover_sheet')} style={style} role="dialog" aria-label={format_text(label)} tabIndex={-1}>
        {children}
      </div>
    </>,
    document.body,
  );
}
