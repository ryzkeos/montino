import { format_text } from '../../shared/utils/format_text';
import type { Slot } from '../../types/api';
import { Icon } from '../common/icon';

interface SlotGridProps {
  slots: Slot[];
  on_select?: (slot: Slot) => void;
}

function slot_title(slot: Slot): string {
  const status = format_text(slot.status);
  return slot.plate_number ? `${slot.slot_label}: ${status}, ${slot.plate_number}` : `${slot.slot_label}: ${status}`;
}

export function SlotGrid({ slots, on_select }: SlotGridProps) {
  return (
    <ul className="plain_list slot_grid">
      {slots.map((slot) => {
        const content =
          slot.status === 'occupied' ? <Icon name="car" size={18} /> : slot.status === 'blocked' ? <Icon name="ban" size={18} /> : slot.slot_index + 1;
        return (
          <li key={slot.id}>
            {on_select && slot.status !== 'occupied' ? (
              <button type="button" className="slot_cell" style={{ width: '100%' }} data-status={slot.status} title={slot_title(slot)} aria-label={slot_title(slot)} onClick={() => on_select(slot)}>
                {content}
              </button>
            ) : (
              <div className="slot_cell" data-status={slot.status} title={slot_title(slot)} role="img" aria-label={slot_title(slot)}>
                {content}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export function SlotLegend() {
  return (
    <div className="slot_legend" aria-label={format_text('Slot Legend')}>
      <span className="slot_legend_item"><span className="slot_legend_swatch" data-status="available" />{format_text('Available')}</span>
      <span className="slot_legend_item"><span className="slot_legend_swatch" data-status="occupied" />{format_text('Occupied')}</span>
      <span className="slot_legend_item"><span className="slot_legend_swatch" data-status="blocked" />{format_text('Blocked')}</span>
    </div>
  );
}
