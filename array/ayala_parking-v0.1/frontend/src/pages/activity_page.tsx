import { useState } from 'react';
import { DataTable, type Column } from '../components/common/data_table';
import { DataState } from '../components/common/data_state';
import { PageHead } from '../components/common/page_head';
import { Pager } from '../components/common/pager';
import { TableSkeleton } from '../components/common/skeleton';
import { PAGE_SIZE } from '../config/app_config';
import { activity_api } from '../services/api';
import { use_async_data } from '../shared/hooks/use_async_data';
import { format_text } from '../shared/utils/format_text';
import { format_datetime, text_or_missing } from '../shared/utils/formatters';
import type { ActivityItem } from '../types/api';

const COLUMNS: Column<ActivityItem>[] = [
  { key: 'created_at', header: 'Time', render: (row) => format_datetime(row.created_at), align: 'left' },
  { key: 'user', header: 'User', render: (row) => text_or_missing(row.user_name), align: 'left' },
  { key: 'action', header: 'Action', render: (row) => format_text(row.action.replace(/_/g, ' ')), align: 'left' },
  { key: 'entity', header: 'Record', render: (row) => format_text(row.entity), align: 'left' },
  { key: 'detail', header: 'Detail', render: (row) => text_or_missing(row.detail), align: 'left', width: '24rem' },
];

export function ActivityPage() {
  const [page, set_page] = useState(1);
  const state = use_async_data((signal) => activity_api.list(page, PAGE_SIZE, signal), [page]);
  return (
    <>
      <PageHead title="Activity" subtitle="Recent Actions By Staff" />
      <DataState state={state} skeleton={<TableSkeleton />} is_empty={(data) => data.items.length === 0} empty_title="No Activity Yet" empty_icon="history">
        {(data) => (
          <>
            <DataTable label="Activity Log" columns={COLUMNS} rows={data.items} row_key={(row) => row.id} min_width="52rem" />
            <Pager page={data.page} page_size={data.page_size} total={data.total} on_change={set_page} />
          </>
        )}
      </DataState>
    </>
  );
}
