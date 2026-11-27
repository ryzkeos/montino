import { format_datetime, format_duration, format_money, format_percent, text_or_missing } from '../../shared/utils/formatters';
import { format_text } from '../../shared/utils/format_text';
import type { Business, Payment, Ticket } from '../../types/api';
import { DetailItem } from './detail_item';

interface ReceiptSheetProps {
  payment: Payment;
  ticket: Ticket;
  business: Business;
}

const DISCOUNT_LABELS = { none: 'None', pwd: 'PWD', senior: 'Senior Citizen' } as const;
const METHOD_LABELS = { cash: 'Cash', gcash: 'GCash', card: 'Card' } as const;

export function ReceiptSheet({ payment, ticket, business }: ReceiptSheetProps) {
  const vat_percent = payment.total_amount > 0 ? Math.round((payment.vat_amount / Math.max(1, payment.vatable_amount)) * 10000) / 100 : 0;
  return (
    <div className="ticket_sheet">
      <div className="ticket_header">
        <h3>{business.business_name}</h3>
        <p>{business.branch_name}</p>
        {business.address ? <p>{business.address}</p> : null}
        {business.tin ? <p>{`TIN ${business.tin}`}</p> : null}
        <p>{format_text('Official Receipt')}</p>
      </div>
      <p className="ticket_number_big mono_text">{payment.receipt_number}</p>
      <dl className="detail_list">
        <DetailItem label="Ticket Number" mono>{payment.ticket_number}</DetailItem>
        <DetailItem label="Plate Number" mono>{payment.plate_number}</DetailItem>
        <DetailItem label="Vehicle Type">{format_text(payment.vehicle_type_name)}</DetailItem>
        <DetailItem label="Slot" mono>{ticket.slot_label}</DetailItem>
        <DetailItem label="Time In">{format_datetime(payment.entry_at)}</DetailItem>
        <DetailItem label="Time Out">{format_datetime(payment.exit_at ?? payment.paid_at)}</DetailItem>
        <DetailItem label="Time Parked">{format_duration(payment.duration_minutes)}</DetailItem>
        <DetailItem label="Cashier">{payment.cashier_name}</DetailItem>
        <DetailItem label="Payment Method">{format_text(METHOD_LABELS[payment.method])}</DetailItem>
        {payment.method !== 'cash' ? <DetailItem label="Reference Number" mono>{text_or_missing(payment.reference_number)}</DetailItem> : null}
      </dl>
      <table className="fee_table">
        <tbody>
          <tr><th scope="row">{format_text('Parking Fee')}</th><td>{format_money(payment.parking_fee)}</td></tr>
          {payment.discount_type !== 'none' ? (
            <tr>
              <th scope="row">{`${format_text('Discount')} ${DISCOUNT_LABELS[payment.discount_type]} (${text_or_missing(payment.discount_id_number)})`}</th>
              <td>{`-${format_money(payment.discount_amount)}`}</td>
            </tr>
          ) : null}
          {payment.is_lost_ticket ? <tr><th scope="row">{format_text('Lost Ticket Fee')}</th><td>{format_money(payment.lost_ticket_fee)}</td></tr> : null}
          <tr data-total="true"><th scope="row">{format_text('Total Paid')}</th><td>{format_money(payment.total_amount)}</td></tr>
          {payment.method === 'cash' ? (
            <>
              <tr data-muted="true"><th scope="row">{format_text('Cash Received')}</th><td>{format_money(payment.amount_tendered)}</td></tr>
              <tr data-muted="true"><th scope="row">{format_text('Change')}</th><td>{format_money(payment.change_amount)}</td></tr>
            </>
          ) : null}
          <tr data-muted="true"><th scope="row">{format_text('Vatable Sales')}</th><td>{format_money(payment.vatable_amount)}</td></tr>
          <tr data-muted="true"><th scope="row">{`VAT ${format_percent(vat_percent)} ${format_text('Included')}`}</th><td>{format_money(payment.vat_amount)}</td></tr>
        </tbody>
      </table>
    </div>
  );
}
