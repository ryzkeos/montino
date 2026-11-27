import { useEffect, useId, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { format_text } from "../../shared/utils/format_text";
import { initials_of } from "../../shared/utils/formatters";
import { use_auth } from "../../state/auth_context";
import { use_toast } from "../../state/toast_context";
import { Icon } from "../common/Icon";

interface MenuItem {
  key: string;
  label: string;
  icon: string;
  run: () => void;
}

export const ProfileMenu = () => {
  const { user, is_admin, logout } = use_auth();
  const toast = use_toast();
  const navigate = useNavigate();
  const [open, set_open] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu_id = useId();

  const close = (restore = true) => {
    set_open(false);
    if (restore) trigger.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    const on_pointer = (event: MouseEvent) => {
      if (root.current && !root.current.contains(event.target as Node)) set_open(false);
    };
    document.addEventListener("mousedown", on_pointer);
    root.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
    return () => document.removeEventListener("mousedown", on_pointer);
  }, [open]);

  if (!user) return null;

  const items: MenuItem[] = [
    { key: "home", label: "Home", icon: "home", run: () => navigate("/") },
    { key: "profile", label: "Profile", icon: "user", run: () => navigate("/profile") },
    ...(is_admin ? [{ key: "users", label: "Users", icon: "users", run: () => navigate("/users") }] : []),
    {
      key: "logout",
      label: "Log Out",
      icon: "log_out",
      run: () => {
        logout().then(() => navigate("/login")).catch(() => toast.push("Log out failed. Try again.", "error"));
      },
    },
  ];

  const on_key_down = (event: React.KeyboardEvent) => {
    const nodes = Array.from(root.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []);
    const index = nodes.indexOf(document.activeElement as HTMLElement);
    if (event.key === "Escape") {
      event.preventDefault();
      close();
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      nodes[(index + 1) % nodes.length]?.focus();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      nodes[(index - 1 + nodes.length) % nodes.length]?.focus();
    } else if (event.key === "Home") {
      event.preventDefault();
      nodes[0]?.focus();
    } else if (event.key === "End") {
      event.preventDefault();
      nodes[nodes.length - 1]?.focus();
    } else if (event.key === "Tab") {
      set_open(false);
    }
  };

  return (
    <div className="profile_menu" ref={root} onKeyDown={open ? on_key_down : undefined}>
      <button
        ref={trigger}
        type="button"
        className="profile_menu_trigger"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menu_id : undefined}
        aria-label={`Account Menu for ${user.name}`}
        onClick={() => set_open(!open)}
      >
        <span className="profile_menu_avatar" aria-hidden="true">{initials_of(user.name)}</span>
        <span className="profile_menu_name">{user.name}</span>
        <Icon name="chevron_down" size={16} />
      </button>
      {open ? (
        <ul id={menu_id} className="profile_menu_list plain_list" role="menu">
          {items.map((item) => (
            <li key={item.key} role="none">
              <button
                type="button"
                role="menuitem"
                className="profile_menu_item"
                onClick={() => {
                  close(false);
                  item.run();
                }}
              >
                <Icon name={item.icon} size={18} />
                {format_text(item.label)}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
};
