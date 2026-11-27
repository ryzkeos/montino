import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { use_auth } from '../../state/auth_context';
import { format_text } from '../../shared/utils/format_text';
import { Icon } from '../common/icon';

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase() || 'U';
}

export function ProfileMenu() {
  const { user, logout } = use_auth();
  const navigate = useNavigate();
  const [open, set_open] = useState(false);
  const root_ref = useRef<HTMLDivElement>(null);
  const trigger_ref = useRef<HTMLButtonElement>(null);
  const panel_ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return undefined;
    const items = () => Array.from(panel_ref.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []);
    items()[0]?.focus();
    const on_pointer = (event: PointerEvent) => {
      if (!root_ref.current?.contains(event.target as Node)) set_open(false);
    };
    const on_key = (event: KeyboardEvent) => {
      const list = items();
      const index = list.indexOf(document.activeElement as HTMLElement);
      if (event.key === 'Escape') {
        set_open(false);
        trigger_ref.current?.focus();
      } else if (event.key === 'ArrowDown') {
        event.preventDefault();
        list[(index + 1) % list.length]?.focus();
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        list[(index - 1 + list.length) % list.length]?.focus();
      } else if (event.key === 'Home') {
        event.preventDefault();
        list[0]?.focus();
      } else if (event.key === 'End') {
        event.preventDefault();
        list[list.length - 1]?.focus();
      } else if (event.key === 'Tab') {
        set_open(false);
      }
    };
    document.addEventListener('pointerdown', on_pointer);
    document.addEventListener('keydown', on_key);
    return () => {
      document.removeEventListener('pointerdown', on_pointer);
      document.removeEventListener('keydown', on_key);
    };
  }, [open]);

  if (!user) return null;
  const handle_logout = async () => {
    set_open(false);
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="profile_menu" ref={root_ref}>
      <button
        ref={trigger_ref}
        type="button"
        className="profile_trigger"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={user.full_name}
        onClick={() => set_open((current) => !current)}
      >
        <span className="profile_avatar" aria-hidden="true">{initials(user.full_name)}</span>
        <span className="profile_name">{user.full_name}</span>
        <Icon name="chevron_down" size={16} />
      </button>
      {open ? (
        <div className="menu_panel" role="menu" ref={panel_ref}>
          <Link to="/profile" className="menu_item" role="menuitem" onClick={() => set_open(false)}>
            <Icon name="user" size={18} />
            {format_text('Profile')}
          </Link>
          <Link to="/" className="menu_item" role="menuitem" onClick={() => set_open(false)}>
            <Icon name="dashboard" size={18} />
            {format_text('Home')}
          </Link>
          <button type="button" className="menu_item" role="menuitem" onClick={handle_logout}>
            <Icon name="exit" size={18} />
            {format_text('Log Out')}
          </button>
        </div>
      ) : null}
    </div>
  );
}
