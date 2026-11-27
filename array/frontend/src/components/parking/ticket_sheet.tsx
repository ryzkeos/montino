import { format_datetime } from '../../shared/utils/formatters';
import { format_text } from '../../shared/utils/format_text';
import type { Ticket } from '../../types/api';
import { use_settings } from '../../state/settings_context';
import { DetailItem } from './detail_item';

export function TicketSheet({ ticket }: { ticket: Ticket }) {
  const { settings } = use_settings();
  return (
    <div className="ticket_sheet">
      <div className="ticket_header">
        <h3>{settings.business_name}</h3>
        <p>{settings.branch_name}</p>
        {settings.address ? <p>{settings.address}</p> : null}
        <p>{format_text('Parking Ticket')}</p>
      </div>
      <p className="ticket_number_big mono_text">{ticket.ticket_number}</p>
      <dl className="detail_list">
        <DetailItem label="Plate Number" mono>{ticket.plate_number}</DetailItem>
        <DetailItem label="Vehicle Type">{format_text(ticket.vehicle_type_name)}</DetailItem>
        <DetailItem label="Area">{format_text(ticket.area_name)}</DetailItem>
        <DetailItem label="Slot" mono>{ticket.slot_label}</DetailItem>
        <DetailItem label="Time In">{format_datetime(ticket.entry_at)}</DetailItem>
        <DetailItem label="Attendant">{ticket.entry_attendant_name}</DetailItem>
      </dl>
      <p className="ticket_header">
        <span>{format_text('Keep This Ticket. Present It At The Exit Booth To Pay And Leave.')}</span>
      </p>
    </div>
  );
}
