import { APP_NAME } from '../../config/api_config';
import { format_text } from '../../shared/utils/format_text';
import { Icon, type IconName } from '../common/icon';
import { Logo } from '../common/logo';
import { Row } from '../common/row';
import './auth_showcase.css';

interface Feature {
  icon: IconName;
  label: string;
}

const FEATURES: Feature[] = [
  { icon: 'calendar', label: 'Clash free bookings' },
  { icon: 'queue', label: 'Fair first in line' },
  { icon: 'users', label: 'Handler, actor, director' },
];

const PREVIEW_LINE = [
  { name: 'Diego Reyes', free: 'Free 1 Dec to 27 Dec', tag: 'Front' },
  { name: 'Ana Dizon', free: 'Free 7 Dec to 6 Jan', tag: '' },
  { name: 'Lea Santos', free: 'Free 2 Dec to 22 Dec', tag: 'Rear' },
];

export function AuthShowcase() {
  return (
    <aside className="auth_showcase" aria-label={`About ${APP_NAME}`}>
      <div className="auth_showcase_brand">
        <Logo size="large" />
        <span className="auth_showcase_name">{APP_NAME}</span>
      </div>
      <div className="auth_showcase_copy">
        <p className="auth_showcase_eyebrow">{format_text('Cast and crew scheduling')}</p>
        <h2 className="auth_showcase_headline">{format_text('Call the next one in line.')}</h2>
        <p className="auth_showcase_text">
          {format_text('Plan every shoot day for your actors and directors. Whoever has waited the longest is booked first.')}
        </p>
      </div>
      <div className="auth_showcase_stage" aria-hidden="true">
        <ol className="plain_list auth_showcase_line">
          {PREVIEW_LINE.map((entry, index) => (
            <li className="auth_showcase_entry" key={entry.name}>
              <span className="auth_showcase_node" data-front={index === 0 ? '' : undefined}>
                {index + 1}
              </span>
              <span className="auth_showcase_person">
                <span className="auth_showcase_person_name">{entry.name}</span>
                <span className="auth_showcase_person_free">{entry.free}</span>
              </span>
              {entry.tag ? <span className="auth_showcase_tag">{entry.tag}</span> : null}
            </li>
          ))}
        </ol>
        <div className="auth_showcase_ticket">
          <Icon name="check_circle" />
          <span className="auth_showcase_person">
            <span className="auth_showcase_person_name">Diego Reyes called</span>
            <span className="auth_showcase_person_free">Harbor Lights, Pier 4, 9:00 AM</span>
          </span>
        </div>
      </div>
      <Row as="ul" wrap fill className="auth_showcase_features">
        {FEATURES.map((feature) => (
          <li className="auth_showcase_feature" key={feature.label}>
            <Icon name={feature.icon} />
            <span>{format_text(feature.label)}</span>
          </li>
        ))}
      </Row>
    </aside>
  );
}
