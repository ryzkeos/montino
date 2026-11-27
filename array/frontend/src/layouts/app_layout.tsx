import { Outlet } from 'react-router-dom';
import { AppHeader } from '../components/navigation/app_header';
import { SectionNav } from '../components/navigation/section_nav';
import { SettingsProvider } from '../state/settings_context';

export function AppLayout() {
  return (
    <>
      <a href="#main_content" className="skip_link">Skip To Content</a>
      <div className="app_sticky">
        <AppHeader />
        <SectionNav />
      </div>
      <main id="main_content" className="page" tabIndex={-1}>
        <SettingsProvider>
          <Outlet />
        </SettingsProvider>
      </main>
    </>
  );
}
