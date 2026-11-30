import { NavLink } from 'react-router-dom';
import { ResponsiveLabel } from '../common/responsive_label';
import { Row } from '../common/row';
import { Icon, type IconName } from '../common/icon';
import './section_nav.css';

interface NavItem {
  to: string;
  icon: IconName;
  long: string;
  short: string;
  end?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { to: '/', icon: 'layout', long: 'Dashboard', short: 'Home', end: true },
  { to: '/people', icon: 'users', long: 'People', short: 'People' },
  { to: '/movies', icon: 'film', long: 'Movies', short: 'Movies' },
  { to: '/schedule', icon: 'calendar', long: 'Schedule', short: 'Plan' },
  { to: '/queue', icon: 'queue', long: 'Queue', short: 'Queue' },
];

export function SectionNav() {
  return (
    <nav className="section_nav" aria-label="Main">
      <Row as="ul" justify="between" fill>
        {NAV_ITEMS.map((item) => (
          <li key={item.to} className="section_nav_item">
            <NavLink to={item.to} end={item.end} className="section_nav_link">
              <Icon name={item.icon} />
              <ResponsiveLabel long={item.long} short={item.short} />
            </NavLink>
          </li>
        ))}
      </Row>
    </nav>
  );
}
