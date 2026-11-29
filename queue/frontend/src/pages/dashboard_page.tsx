import { useNavigate } from 'react-router-dom';
import { AsyncView } from '../components/common/async_view';
import { Button } from '../components/common/button';
import { EmptyState } from '../components/common/empty_state';
import { PageHead } from '../components/common/page_head';
import { Row } from '../components/common/row';
import { SectionHead } from '../components/common/section_head';
import { CardSkeleton, ListSkeleton } from '../components/common/skeleton';
import { BookingTable } from '../modules/bookings/booking_table';
import { dashboard_service } from '../services/data_services';
import { use_async } from '../shared/hooks/use_async';
import { format_text } from '../shared/utils/format_text';
import { format_date, format_number, local_today } from '../shared/utils/formatters';
import { use_auth } from '../state/auth_context';
import type { DashboardData } from '../types';
import './dashboard_page.css';

interface StatCard {
  label: string;
  value: number;
}

function stat_cards(data: DashboardData): StatCard[] {
  if (data.scope === 'handler') {
    const stats = data.stats;
    return [
      { label: 'Actors', value: stats.actors },
      { label: 'Directors', value: stats.directors },
      { label: 'Active Movies', value: stats.active_movies },
      { label: 'Bookings Today', value: stats.bookings_today },
      { label: 'Upcoming Bookings', value: stats.bookings_upcoming },
      { label: 'Actor Queue', value: stats.queue_actors },
      { label: 'Director Queue', value: stats.queue_directors },
    ];
  }
  return [
    { label: 'Upcoming Bookings', value: data.stats.bookings_upcoming },
    { label: 'To Confirm', value: data.stats.bookings_to_confirm },
    { label: 'In Queue', value: data.stats.in_queue },
  ];
}

export function DashboardPage() {
  const { user } = use_auth();
  const navigate = useNavigate();
  const today = local_today();
  const state = use_async((signal) => dashboard_service.get(today, signal), [today]);
  const is_handler = user?.role === 'handler';

  return (
    <div className="page_stack">
      <PageHead title="Dashboard" subtitle={format_date(today)} />
      <AsyncView
        state={state}
        skeleton={
          <div className="page_stack">
            <CardSkeleton count={is_handler ? 7 : 3} />
            <ListSkeleton rows={5} />
          </div>
        }
        empty={null}
        is_empty={() => false}
      >
        {(data) => (
          <div className="page_stack">
            <Row as="ul" justify="between" wrap fill className="dashboard_stats">
              {stat_cards(data).map((card) => (
                <li className="dashboard_stat" key={card.label}>
                  <span className="dashboard_stat_label">{format_text(card.label)}</span>
                  <span className="dashboard_stat_value">{format_number(card.value)}</span>
                </li>
              ))}
            </Row>
            <SectionHead title="Upcoming Bookings" note={data.upcoming.length > 0 ? format_text(`Next ${data.upcoming.length}`) : undefined} />
            {data.upcoming.length === 0 ? (
              <EmptyState
                icon="calendar"
                title="No Upcoming Bookings"
                body={is_handler ? 'Add a booking to fill the schedule.' : 'Join the queue to get booked on a movie.'}
                action={
                  <Button variant="primary" onClick={() => navigate(is_handler ? '/schedule' : '/queue')}>
                    {is_handler ? 'Open Schedule' : 'Open Queue'}
                  </Button>
                }
              />
            ) : (
              <BookingTable label="Upcoming Bookings" rows={data.upcoming} show_person={Boolean(is_handler)} />
            )}
          </div>
        )}
      </AsyncView>
    </div>
  );
}
