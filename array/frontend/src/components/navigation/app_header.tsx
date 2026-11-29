import { Link } from 'react-router-dom';
import { APP_NAME } from '../../config/app_config';
import { use_theme } from '../../state/theme_context';
import { Logo } from '../common/logo';
import { IconButton } from '../common/icon_button';
import { ProfileMenu } from './profile_menu';

export function AppHeader() {
  const { theme, toggle_theme } = use_theme();
  return (
    <header className="app_header">
      <Link to="/" className="brand" aria-label={APP_NAME}>
        <Logo size={34} />
        <span className="brand_text">{APP_NAME}</span>
      </Link>
      <div className="app_header_actions">
        <IconButton icon={theme === 'dark' ? 'sun' : 'moon'} label={theme === 'dark' ? 'Use Light Theme' : 'Use Dark Theme'} onClick={toggle_theme} />
        <ProfileMenu />
      </div>
    </header>
  );
}
