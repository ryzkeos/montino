import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { format_text } from "../../shared/utils/format_text";

interface PopoverProps {
  open: boolean;
  anchor: RefObject<HTMLElement | null>;
  on_close: () => void;
  label: string;
  children: ReactNode;
}

interface Placement {
  top: number;
  left: number;
  sheet: boolean;
}

const FOCUSABLE = 'button:not([disabled]), select:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';

export const Popover = ({ open, anchor, on_close, label, children }: PopoverProps) => {
  const panel = useRef<HTMLDivElement>(null);
  const [placement, set_placement] = useState<Placement | null>(null);
  const close_ref = useRef(on_close);
  close_ref.current = on_close;

  useLayoutEffect(() => {
    if (!open) {
      set_placement(null);
      return;
    }
    const measure = () => {
      const trigger = anchor.current;
      const element = panel.current;
      if (!trigger || !element) return;
      if (window.matchMedia("(max-width: 40rem)").matches) {
        set_placement({ top: 0, left: 0, sheet: true });
        return;
      }
      const edge = parseFloat(getComputedStyle(document.documentElement).fontSize) / 2;
      const rect = trigger.getBoundingClientRect();
      const height = element.offsetHeight;
      const width = element.offsetWidth;
      const below = window.innerHeight - rect.bottom;
      const above = rect.top;
      const flip = below < height + edge && above > below;
      const top = flip ? Math.max(edge, rect.top - height - edge) : Math.max(edge, Math.min(rect.bottom + edge, window.innerHeight - height - edge));
      const left = Math.max(edge, Math.min(rect.left, window.innerWidth - width - edge));
      set_placement({ top, left, sheet: false });
    };
    measure();
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    return () => {
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
    };
  }, [open, anchor]);

  useEffect(() => {
    if (!open) return;
    const trigger = anchor.current;
    const on_down = (event: MouseEvent) => {
      const target = event.target as Node;
      if (panel.current?.contains(target) || trigger?.contains(target)) return;
      close_ref.current();
    };
    document.addEventListener("mousedown", on_down);
    const frame = window.requestAnimationFrame(() => {
      const element = panel.current;
      (element?.querySelector<HTMLElement>("[data-autofocus]") ?? element?.querySelector<HTMLElement>(FOCUSABLE))?.focus();
    });
    return () => {
      document.removeEventListener("mousedown", on_down);
      window.cancelAnimationFrame(frame);
      trigger?.focus();
    };
  }, [open, anchor]);

  if (!open) return null;

  const on_key_down = (event: React.KeyboardEvent) => {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      on_close();
      return;
    }
    if (event.key !== "Tab" || !panel.current) return;
    const items = Array.from(panel.current.querySelectorAll<HTMLElement>(FOCUSABLE));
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
    <>
      {placement?.sheet ? <div className="popover_backdrop" /> : null}
      <div
        ref={panel}
        className={`popover${placement?.sheet ? " popover_sheet" : ""}`}
        role="dialog"
        aria-label={format_text(label)}
        data-ready={placement ? "true" : "false"}
        style={placement && !placement.sheet ? { top: placement.top, left: placement.left } : undefined}
        onKeyDown={on_key_down}
      >
        {children}
      </div>
    </>,
    document.body
  );
};
