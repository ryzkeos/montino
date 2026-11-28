import type { ReactNode } from 'react';
import { Row } from '../../components/common/row';
import { TableWrapper } from '../../components/common/table_wrapper';
import { StatusTag } from '../../components/common/status_tag';
import { BOOKING_STATUS_OPTIONS, BOOKING_STATUS_TONES, label_of } from '../../shared/constants/option_labels';
import { format_text } from '../../shared/utils/format_text';
import { format_date, format_time_range, format_weekday, show } from '../../shared/utils/formatters';
import type { Booking } from '../../types';

interface BookingTableProps {
  label: string;
  rows: Booking[];
  show_person: boolean;
  actions?: (booking: Booking) => ReactNode;
}

export function BookingTable({ label, rows, show_person, actions }: BookingTableProps) {
  return (
    <TableWrapper label={label}>
      <table className="data_table">
        <thead>
          <tr>
            <th data-align="left">{format_text('Date')}</th>
            <th data-align="center">{format_text('Time')}</th>
            {show_person ? <th data-align="left">{format_text('Person')}</th> : null}
            <th data-align="left">{format_text('Role')}</th>
            <th data-align="left">{format_text('Movie')}</th>
            <th data-align="left">{format_text('Place')}</th>
            <th data-align="center">{format_text('Status')}</th>
            {actions ? <th data-align="center">{format_text('Actions')}</th> : null}
          </tr>
        </thead>
        <tbody>
          {rows.map((booking) => {
            const date_text = `${format_weekday(booking.booking_date)} ${format_date(booking.booking_date)}`;
            return (
              <tr key={booking.id}>
                <td data-align="left" className="data_table_primary" title={date_text}>
                  {date_text}
                </td>
                <td data-align="center">{format_time_range(booking.start_time, booking.end_time)}</td>
                {show_person ? (
                  <td data-align="left" title={booking.person.full_name}>
                    {booking.person.full_name}
                  </td>
                ) : null}
                <td data-align="left" title={booking.role_name}>
                  {show(booking.role_name)}
                </td>
                <td data-align="left" title={booking.movie.title}>
                  {booking.movie.title}
                </td>
                <td data-align="left" title={booking.address ? `${booking.place}, ${booking.address}` : booking.place}>
                  {booking.place}
                </td>
                <td data-align="center">
                  <StatusTag
                    label={label_of(BOOKING_STATUS_OPTIONS, booking.status)}
                    tone={BOOKING_STATUS_TONES[booking.status] ?? 'neutral'}
                  />
                </td>
                {actions ? (
                  <td data-align="center">
                    <Row justify="between">{actions(booking)}</Row>
                  </td>
                ) : null}
              </tr>
            );
          })}
        </tbody>
      </table>
    </TableWrapper>
  );
}
