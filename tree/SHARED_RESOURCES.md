# Shared Resources

Reuse these before writing new ones.

## Frontend (`frontend/src`)

Design tokens: `styles/tokens.css` (spacing, radius, type, colors, z-index, popover and field sizes, light and dark themes). Base and native control resets: `styles/base.css`.

Common components (`components/common`): `button`, `icon_button`, `icon` (single icon set), `text_field` (floating label, multiline, password trailing actions), `select_field` (floating label), `select` (compact, custom chevron), `date_field`, `time_field`, `date_time_field` (custom pickers, no native date or time inputs), `popover` (portal, flips above, bottom sheet under 40rem, Escape closes only the popover), `row` (justify-content layout for rows of one kind of component), `segmented`, `modal` (with `modal_stack`), `confirm_dialog`, `banner`, `table_wrapper`, `page_head`, `section_head`, `tag`, `avatar`, `marquee`, `responsive_label`, `skeleton`, `empty_state`, `error_state`. Toasts: `state/toast_context` (`use_toast`).

Auth components (`components/auth`): `auth_card`, `password_field`, `password_help`.

Navigation (`components/navigation`): `profile_menu`. Layout: `layouts/app_layout`.

Story tree components (`components/tree`): `tree_view` (accessible tree), `traversal_list`, `node_detail`, `cast_modal`, `forms` (film, act, setting, scene, shot, character, appearance and line forms).

Hooks (`shared/hooks`): `use_async`, `use_submit`.

Utils (`shared/utils`): `date_utils` (calendar grid, date and time parsing for the pickers), `format_text` (title and sentence case for every displayed string), `formatters` (dates, numbers, minutes, missing values), `process_image` (square crop for avatars), `user_error`.

Services: `services/api` (request, errors, timeout), `services/auth_service`, `services/film_service`.

State: `state/auth_context`, `state/theme_context`, `state/toast_context`. Constants: `config/constants`.

## Backend (`backend/src`)

Tree data structure: `structures/story_tree` (insert, find, path, depth first, level order, height, counts). Tree builder: `services/story_service`.

Validation: `utils/validation` (zod helpers, password rule). Errors: `utils/errors`. Security: `utils/security` (scrypt hash, session tokens). Users: `utils/user_view`.

Middleware: `middleware/auth` (`load_session`, `require_auth`, `require_role`, `can_edit`, `admin_only`), `middleware/error_handler`.

Routes: `routes/auth_routes`, `routes/user_routes`, `routes/film_routes`, `routes/story_routes`.

Database: `db/connection`, `db/schema`, `db/bootstrap`, `db/seed`. Config: `config/env`.
