import { Link, Outlet } from "react-router-dom";
import { IconButton } from "../components/common/icon_button";
import { Icon } from "../components/common/icon";
import { ProfileMenu } from "../components/navigation/profile_menu";
import { APP_NAME } from "../config/constants";
import { use_theme } from "../state/theme_context";

export const AppLayout = () => {
  const { theme, toggle } = use_theme();
  return (
    <>
      <a className="skip_link" href="#main">Skip To Content</a>
      <header className="app_header">
        <Link to="/" className="app_header_brand" aria-label={`${APP_NAME} Home`}>
          <Icon name="tree" size={24} />
          <span className="app_header_brand_name">{APP_NAME}</span>
        </Link>
        <div className="app_header_actions">
          <IconButton icon={theme === "dark" ? "sun" : "moon"} label={theme === "dark" ? "Use Light Theme" : "Use Dark Theme"} onClick={toggle} />
          <ProfileMenu />
        </div>
      </header>
      <main id="main" className="app_main" tabIndex={-1}>
        <Outlet />
      </main>
    </>
  );
};
