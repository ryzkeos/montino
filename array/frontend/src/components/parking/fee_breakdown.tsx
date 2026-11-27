import { format_duration, format_money, format_percent } from '../../shared/utils/formatters';
import { format_text } from '../../shared/utils/format_text';
import type { Quote } from '../../types/api';

export function FeeBreakdown({ quote }: { quote: Quote }) {
  return (
    <table className="fee_table">
      <tbody>
        <tr><th scope="row">{format_text('Time Parked')}</th><td>{format_duration(quote.duration_minutes)}</td></tr>
        <tr>
          <th scope="row">{format_text(quote.grace_applied ? 'Parking Fee (Grace Period)' : 'Parking Fee')}</th>
          <td>{format_money(quote.parking_fee)}</td>
        </tr>
        {quote.discount_type !== 'none' ? (
          <tr><th scope="row">{`${format_text('Discount')} ${format_percent(quote.discount_percent)}`}</th><td>{`-${format_money(quote.discount_amount)}`}</td></tr>
        ) : null}
        {quote.is_lost_ticket ? (
          <tr><th scope="row">{format_text('Lost Ticket Fee')}</th><td>{format_money(quote.lost_ticket_fee)}</td></tr>
        ) : null}
        <tr data-total="true"><th scope="row">{format_text('Total Due')}</th><td>{format_money(quote.total_amount)}</td></tr>
        <tr data-muted="true"><th scope="row">{format_text('Vatable Sales')}</th><td>{format_money(quote.vatable_amount)}</td></tr>
        <tr data-muted="true"><th scope="row">{`VAT ${format_percent(quote.vat_percent)} ${format_text('Included')}`}</th><td>{format_money(quote.vat_amount)}</td></tr>
      </tbody>
    </table>
  );
}
