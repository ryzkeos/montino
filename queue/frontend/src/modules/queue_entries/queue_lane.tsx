import { useId, type ReactNode } from 'react';
import { EmptyState } from '../../components/common/empty_state';
import { IconButton } from '../../components/common/icon_button';
import { Marquee } from '../../components/common/marquee';
import { SectionHead } from '../../components/common/section_head';
import { format_text } from '../../shared/utils/format_text';
import { format_date_range } from '../../shared/utils/formatters';
import type { QueueEntry } from '../../types';
import './queue_lane.css';

interface QueueLaneProps {
  title: string;
  entries: QueueEntry[];
  empty_body: string;
  empty_action?: ReactNode;
  can_leave: (entry: QueueEntry) => boolean;
  on_leave: (entry: QueueEntry) => void;
}

export function QueueLane({ title, entries, empty_body, empty_action, can_leave, on_leave }: QueueLaneProps) {
  const heading_id = useId();
  return (
    <section className="queue_lane" aria-labelledby={heading_id}>
      <div className="queue_lane_head" id={heading_id}>
        <SectionHead title={title} note={format_text(`${entries.length} Waiting`)} />
      </div>
      {entries.length === 0 ? (
        <EmptyState icon="queue" title="Queue Is Empty" body={empty_body} action={empty_action} framed={false} />
      ) : (
        <ol className="plain_list queue_lane_list">
          {entries.map((entry) => {
            const dates = format_date_range(entry.available_from, entry.available_to);
            const detail = entry.movie ? `${dates} for ${entry.movie.title}` : dates;
            return (
              <li className="queue_row" key={entry.id}>
                <span className="queue_row_node" data-front={entry.is_front ? '' : undefined}>
                  <span className="visually_hidden">{format_text('Position')} </span>
                  {entry.position}
                </span>
                <div className="queue_row_main">
                  <div className="queue_row_name">
                    <Marquee>{entry.person.full_name}</Marquee>
                  </div>
                  <div className="queue_row_detail">
                    {entry.is_front ? <span className="queue_row_chip">{format_text('Front')}</span> : null}
                    {entry.is_rear ? <span className="queue_row_chip queue_row_chip_rear">{format_text('Rear')}</span> : null}
                    <Marquee>{detail}</Marquee>
                  </div>
                </div>
                {can_leave(entry) ? (
                  <IconButton icon="close" tone="danger" label={`Remove ${entry.person.full_name} From Queue`} onClick={() => on_leave(entry)} />
                ) : null}
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
