import { Link } from 'react-router-dom';
import { APP_NAME } from '../../config/api_config';
import { use_theme } from '../../state/theme_context';
import { Icon } from '../common/icon';
import { IconButton } from '../common/icon_button';
import { ProfileMenu } from './profile_menu';
import './app_header.css';

export function AppHeader() {
  const { theme, toggle_theme } = use_theme();
  return (
    <div className="app_header">
      <Link to="/" className="app_header_brand" aria-label={`${APP_NAME} home`}>
        <Icon name="film" />
        <span className="app_header_name">{APP_NAME}</span>
      </Link>
      <div className="app_header_tools">
        <IconButton
          icon={theme === 'dark' ? 'sun' : 'moon'}
          label={theme === 'dark' ? 'Use Light Theme' : 'Use Dark Theme'}
          onClick={toggle_theme}
        />
        <ProfileMenu />
      </div>
    </div>
  );
}
