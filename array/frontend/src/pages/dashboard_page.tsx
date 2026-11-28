import { useEffect } from 'react';
import { DataState } from '../components/common/data_state';
import { IconButton } from '../components/common/icon_button';
import { PageHead } from '../components/common/page_head';
import { Row } from '../components/common/row';
import { SectionHead } from '../components/common/section_head';
import { CardsSkeleton, Skeleton } from '../components/common/skeleton';
import { StatCard } from '../components/common/stat_card';
import { Tag } from '../components/common/tag';
import { SlotGrid, SlotLegend } from '../components/parking/slot_grid';
import { use_parking_dialogs } from '../components/parking/use_parking_dialogs';
import { dashboard_api } from '../services/api';
import { use_async_data } from '../shared/hooks/use_async_data';
import { format_text } from '../shared/utils/format_text';
import { format_money, format_number } from '../shared/utils/formatters';
import { use_auth } from '../state/auth_context';
import type { AreaWithSlots, Slot } from '../types/api';

const REFRESH_MS = 30000;

export function DashboardPage() {
  const { user } = use_auth();
  const state = use_async_data((signal) => dashboard_api.get(signal), []);
  const { reload } = state;
  const { open_entry, open_exit, dialogs } = use_parking_dialogs(reload);

  const select_slot = (area: AreaWithSlots, slot: Slot) => {
    if (slot.status === 'available') {
      open_entry({ kind: 'slot', slot_id: slot.id, slot_label: slot.slot_label, area_name: area.name, vehicle_type_name: area.vehicle_type_name });
    } else if (slot.status === 'occupied' && slot.ticket_number) {
      open_exit(slot.ticket_number);
    }
  };

  useEffect(() => {
    const timer = window.setInterval(reload, REFRESH_MS);
    return () => window.clearInterval(timer);
  }, [reload]);

  return (
    <>
      <PageHead
        title="Dashboard"
        subtitle={user ? `Select A Free Slot To Enter A Vehicle Or An Occupied Slot To Exit, ${user.full_name}` : undefined}
        actions={<IconButton icon="refresh" label="Refresh" bordered disabled={state.refreshing} onClick={reload} />}
      />
      <DataState
        state={state}
        skeleton={
          <>
            <CardsSkeleton />
            <SectionHead title="Parking Areas" />
            <Skeleton height="14rem" />
          </>
        }
        is_empty={(data) => data.areas.length === 0}
        empty_title="No Parking Areas Yet"
        empty_body="An admin can add parking areas from the areas page."
        empty_icon="grid"
      >
        {(data) => (
          <>
            <Row justify="around" wrap cards>
              <StatCard icon="car" label="Parked Now" value={format_number(data.stats.active_vehicles)} />
              <StatCard icon="parking" label="Free Slots" value={format_number(data.stats.available_slots)} />
              <StatCard icon="entry" label="Entries Today" value={format_number(data.stats.entries_today)} />
              <StatCard
                icon="receipt"
                label={data.stats.revenue_scope === 'all' ? 'Collected Today' : 'My Collections Today'}
                value={format_money(data.stats.revenue_today, data.currency_code)}
              />
            </Row>
            <SectionHead title="Parking Areas" note={<SlotLegend />} />
            <Row justify="center" wrap cards className="area_grid">
              {data.areas.map((area) => {
                const usable = Math.max(1, area.capacity - area.blocked);
                const percent = Math.min(100, Math.round((area.occupied / usable) * 100));
                const level = percent >= 100 ? 'full' : percent >= 80 ? 'high' : 'normal';
                return (
                  <section key={area.id} className="card area_card" aria-label={format_text(area.name)}>
                    <div className="area_head">
                      <h3 className="area_title">{format_text(area.name)}</h3>
                      <Tag tone="info">{area.vehicle_type_name}</Tag>
                      {!area.is_active ? <Tag tone="warning">Closed</Tag> : null}
                    </div>
                    <div
                      className="meter"
                      role="progressbar"
                      aria-label={format_text(`${area.name} Occupancy`)}
                      aria-valuemin={0}
                      aria-valuemax={usable}
                      aria-valuenow={area.occupied}
                    >
                      <div className="meter_fill" data-level={level} style={{ width: `${percent}%` }} />
                    </div>
                    <div className="meter_caption number_text">
                      <span>{`${format_number(area.occupied)} ${format_text('Occupied')}`}</span>
                      <span>{`${format_number(area.available)} ${format_text('Free')} / ${format_number(area.capacity)}`}</span>
                    </div>
                    <SlotGrid
                      slots={area.slots}
                      on_select={(slot) => select_slot(area, slot)}
                      is_selectable={(slot) => (area.is_active ? slot.status !== 'blocked' : slot.status === 'occupied')}
                    />
                  </section>
                );
              })}
            </Row>
          </>
        )}
      </DataState>
      {dialogs}
    </>
  );
}
