import { format_text } from '../../shared/utils/format_text';
import type { Slot } from '../../types/api';
import { Icon } from '../common/icon';
import { Row } from '../common/row';

interface SlotGridProps {
  slots: Slot[];
  on_select?: (slot: Slot) => void;
  is_selectable?: (slot: Slot) => boolean;
}

function slot_title(slot: Slot, selectable: boolean): string {
  const status = format_text(slot.status);
  const base = slot.plate_number ? `${slot.slot_label}: ${status}, ${slot.plate_number}` : `${slot.slot_label}: ${status}`;
  if (!selectable) return base;
  return slot.status === 'occupied' ? `${base}. ${format_text('Open To Process Exit')}` : slot.status === 'available' ? `${base}. ${format_text('Open To Enter A Vehicle')}` : base;
}

export function SlotGrid({ slots, on_select, is_selectable = (slot) => slot.status !== 'occupied' }: SlotGridProps) {
  return (
    <ul className="plain_list slot_grid">
      {slots.map((slot) => {
        const selectable = Boolean(on_select) && is_selectable(slot);
        const title = slot_title(slot, selectable);
        const content = (
          <>
            <Icon name={slot.status === 'occupied' ? 'car' : slot.status === 'blocked' ? 'ban' : 'plus'} size={16} />
            <span className="slot_number">{slot.slot_index + 1}</span>
          </>
        );
        return (
          <li key={slot.id}>
            {selectable ? (
              <button type="button" className="slot_cell" data-status={slot.status} title={title} aria-label={title} onClick={() => on_select?.(slot)}>
                {content}
              </button>
            ) : (
              <div className="slot_cell" data-status={slot.status} title={title} role="img" aria-label={title}>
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
    <Row justify="center" wrap className="slot_legend" label={format_text('Slot Legend')}>
      <span className="slot_legend_item"><span className="slot_legend_swatch" data-status="available" />{format_text('Free')}</span>
      <span className="slot_legend_item"><span className="slot_legend_swatch" data-status="occupied" />{format_text('Occupied')}</span>
      <span className="slot_legend_item"><span className="slot_legend_swatch" data-status="blocked" />{format_text('Blocked')}</span>
    </Row>
  );
}
