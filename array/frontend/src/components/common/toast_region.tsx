import { createPortal } from 'react-dom';
import { format_text } from '../../shared/utils/format_text';
import { Icon } from './icon';
import { IconButton } from './icon_button';

export interface ToastItem {
  id: number;
  tone: 'success' | 'error' | 'info';
  message: string;
}

interface ToastRegionProps {
  items: ToastItem[];
  on_dismiss: (id: number) => void;
}

export function ToastRegion({ items, on_dismiss }: ToastRegionProps) {
  return createPortal(
    <div className="toast_region">
      {items.map((item) => (
        <div key={item.id} className="toast" data-tone={item.tone} role={item.tone === 'error' ? 'alert' : 'status'}>
          <span className="toast_icon"><Icon name={item.tone === 'success' ? 'check' : item.tone === 'error' ? 'alert' : 'info'} size={18} /></span>
          <p className="toast_text">{format_text(item.message)}</p>
          <IconButton inline icon="close" label="Dismiss" onClick={() => on_dismiss(item.id)} />
        </div>
      ))}
    </div>,
    document.body,
  );
}
