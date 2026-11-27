import { format_text } from '../../shared/utils/format_text';
import { Icon, type IconName } from './icon';

interface StatCardProps {
  label: string;
  value: string;
  icon: IconName;
  note?: string;
}

export function StatCard({ label, value, icon, note }: StatCardProps) {
  return (
    <div className="stat_card">
      <span className="stat_icon"><Icon name={icon} size={20} /></span>
      <div className="stat_text">
        <p className="stat_label">{format_text(label)}</p>
        <p className="stat_value number_text">{value}</p>
        {note ? <p className="stat_note">{format_text(note)}</p> : null}
      </div>
    </div>
  );
}
