# Shared Resources

Reuse these before writing new ones.

## Frontend (`frontend/src`)

Design tokens: `styles/tokens.css` (spacing, radius, type, colors, z-index, light and dark themes). Base and native control resets: `styles/base.css`.

Common components (`components/common`): `button`, `icon_button`, `icon` (single icon set), `text_field` (floating label, date and time icons, multiline), `select_field`, `filter_select`, `segmented_control`, `form_grid`, `form_modal`, `modal`, `confirm_dialog`, `toast` (`use_toast`), `banner`, `table_wrapper` (with `data_table` classes in its css), `pager`, `search_bar`, `filter_panel`, `page_head`, `section_head`, `status_tag`, `marquee`, `responsive_label`, `skeleton`, `empty_state`, `error_state`, `async_view` (loading, error, empty, success), `row` (rows of one kind of component, with `fill` to span the parent and `equal` for equal heights), `avatar` (photo or initials), `logo` (the Next Call mark), `popover` (portal, flips above, bottom sheet under 40rem), `date_field`, `time_field`, `date_time_field` (custom pickers, no native date or time inputs).

Auth components (`components/auth`): `auth_card`, `password_field`, `password_help_dialog`.

Navigation (`components/navigation`): `app_header`, `section_nav`, `profile_menu`.

Domain forms and tables: `modules/people/person_form`, `modules/movies/movie_form`, `modules/bookings/booking_form`, `modules/bookings/booking_table`, `modules/queue_entries/enqueue_form`, `assign_form`, `queue_lane`.

Hooks (`shared/hooks`): `use_async`, `use_debounce`, `use_options` (`use_people_options`, `use_movie_options`).

Utils (`shared/utils`): `date_math` (calendar grid and date shifting for the pickers), `format_text` (title and sentence case for every displayed string), `formatters` (dates, times, money, numbers, missing values), `form_helpers` (validation and api error mapping).

Constants: `shared/constants/option_labels.ts` (select options, status tones). Config: `config/api_config.ts`.

Services: `services/api_service.ts` (request, errors, timeout), `services/data_services.ts` (one object per resource).

State: `state/auth_context`, `state/theme_context`.

## Backend (`backend/src`)

Queue data structure: `shared/data_structures/queue.ts`.

Constants: `shared/constants/domain_constants.ts` (roles, kinds, statuses, paging).

Validation: `shared/validators/common_schema.ts` (dates, times, text, ids, `parse_input`).

Utils: `shared/utils/password_utils.ts` (scrypt hash, session tokens), `shared/utils/date_utils.ts`.

Errors and middleware: `core/errors/app_error.ts`, `core/middleware/authentication_middleware.ts` (`require_user`, `require_role`), `core/middleware/error_middleware.ts`.

Database: `infrastructure/database/database_connection.ts`, `schema.ts`, `seed.ts`.

Booking rules reused by the queue assignment: `modules/bookings/bookings_service.ts` (`validate_booking`, `insert_booking`).
