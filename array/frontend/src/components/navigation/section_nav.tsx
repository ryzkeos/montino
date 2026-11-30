import { NavLink } from 'react-router-dom';
import { use_auth } from '../../state/auth_context';
import { format_text } from '../../shared/utils/format_text';
import { Icon, type IconName } from '../common/icon';
import { ResponsiveLabel } from '../common/responsive_label';
import { Row } from '../common/row';
import type { Role } from '../../types/api';

interface NavItem {
  to: string;
  label: string;
  icon: IconName;
  roles: Role[];
  end?: boolean;
}

const ITEMS: NavItem[] = [
  { to: '/', label: 'Dashboard', icon: 'dashboard', roles: ['admin', 'attendant'], end: true },
  { to: '/vehicles', label: 'Vehicles', icon: 'car', roles: ['admin', 'attendant'] },
  { to: '/transactions', label: 'Transactions', icon: 'receipt', roles: ['admin', 'attendant'] },
  { to: '/admin/users', label: 'Users', icon: 'users', roles: ['admin'] },
  { to: '/admin/rates', label: 'Rates', icon: 'tag', roles: ['admin'] },
  { to: '/admin/areas', label: 'Areas', icon: 'grid', roles: ['admin'] },
  { to: '/admin/settings', label: 'Settings', icon: 'settings', roles: ['admin'] },
  { to: '/admin/activity', label: 'Activity', icon: 'history', roles: ['admin'] },
];

export function SectionNav() {
  const { user } = use_auth();
  if (!user) return null;
  return (
    <nav className="section_nav" aria-label="Main">
      <Row as="ul" justify="around" fill className="plain_list">
        {ITEMS.filter((item) => item.roles.includes(user.role)).map((item) => (
          <li key={item.to} className="section_nav_item">
            <NavLink to={item.to} end={item.end} className="section_nav_link" aria-label={format_text(item.label)} title={format_text(item.label)}>
              <Icon name={item.icon} size={18} />
              <ResponsiveLabel long={format_text(item.label)} short="" />
            </NavLink>
          </li>
        ))}
      </Row>
    </nav>
  );
}
