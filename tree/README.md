# Story Root

Film story directory for DSA proposals.

## About

Story Root turns a film into a navigable tree that is seven levels deep. Writers build and edit the tree, viewers read it, and admins manage the users. Every tree shows its node count and its number of levels. The story can also be read in depth first order and level order, which are the two standard tree traversals.

The roles are admin, writer and viewer, and they are enforced by the backend. The admin can do everything a writer can do and also manages the user roles and access. The writer creates, edits and deletes the films and everything inside them. The viewer reads only and is the default for a new sign up.

The seven levels of the tree are the film, the act with its number, title and summary, the setting with its interior, exterior or mixed kind, the scene with the number, the title, the time of day, the duration, the shoot date, the status and the summary, the shot with its number, type, camera movement, duration and description, the character in the shot with the action, the notes and the link to a film cast member, and the line with its text and delivery. The tree module handles the insert, the find, the path, the depth first and the level order walks, the height and the counts.

Every user can upload a profile photo and change the name, the email and the password from the profile page. A new email needs the current password. The photo is cropped to a square, resized to 256 pixels in the browser, and stored in the SQLite database. The backend runs on port 4000 with the database file at backend/data/tree.sqlite, and the frontend runs on 5173 and proxies the api to the backend. The dev server listens on all interfaces and the api allows every origin, so other devices on the network can open the app at the computer address. The seed script fills the database with three films that are each seven levels deep, so the tree has something to show on the first start. A database made by the older four level version is rebuilt on the next start.

The shared parts live in `frontend/src` and are reused by every page: the custom controls, the Popover, the DateField, the TimeField, the DateTimeField, the Select, the SelectField, the TextField and the PasswordField, so no native date, time, spinner, clear or reveal control is shown in any browser, the Row, which spaces same-type children with an explicit justify of start, center, end, between, around or evenly and a wrap option, the display components, the Button, the IconButton, the Icon, the Tag, the Avatar, the Segmented, the Modal, the ConfirmDialog, the Banner, the Skeleton, the EmptyState, the ErrorState, the TableWrapper, the Marquee and the ResponsiveLabel, all in `frontend/src/components/common`, and the helpers, the design tokens in `styles/tokens.css`, the date helpers in `shared/utils/date_utils.ts`, the text helpers in `shared/utils/format_text.ts` and the formatters in `shared/utils/formatters.ts`.

## Credits

- Author: ryzkeos
- Published: November 28, 2026
- Course: Data Structures and Algorithms, BSIT 2-7
- Built with: React, TypeScript, Vite, Node.js, Express, SQLite, Zod

## Version history

### v0.1 (2026-11-27)

- Added the tree module with the roles, the SQLite storage and the story tree view.
- Added the backend, the frontend and the shared components.

### v0.2 (2026-11-27)

- Added the profile photo upload, cropped to a square and resized to 256 pixels in the browser.
- Renamed the site and dropped the node minimum banner.
- Seeded three films so the tree has content on the first start.

### v0.3 (2026-11-28)

- Made the tree seven levels deep with the acts, the shots and the lines.
- Named the site Story Root.
- Made the email editable, with the current password required for a change.

### v0.4 (2026-11-28)

- Replaced the native date and time inputs with custom pickers that look the same in every browser.
- Added the Row layout component and used it for every button group, stat row and card row.
