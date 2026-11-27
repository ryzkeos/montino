# Story Root

Film story directory for DSA proposals.

## About

Story Root turns a film into a tree that is seven levels deep. Writers build and edit it, viewers read it, and admins manage users. Every tree shows its node count and its depth. The story can also be read in depth first order and level order, which are the two standard tree traversals.

Tree levels:

1. film
2. act (number, title, summary)
3. setting (interior, exterior, mixed, with place and time period)
4. scene (number, title, time of day, duration, shoot date, status, summary)
5. shot (number, type, camera movement, duration, description)
6. character in the shot (what they do, notes, linked to a film cast member)
7. line (what they say and how)

Roles:

- admin: everything a writer can do, plus manage user roles and access
- writer: create, edit, and delete films and everything inside them
- viewer: read only (default for new sign ups)

Every user can upload a profile photo and change their name, email, and password from the profile page. Changing the email asks for the current password.

## Installation

Requires Node 20 or newer.

```
cd backend
npm install
cp .env.example .env
```

Set `ADMIN_PASSWORD` in `.env`, then export the values (or use your own env loader). The first admin is created on the first start.

```
cd frontend
npm install
```

## Usage

Backend (port 4000, sqlite file at `backend/data/tree.sqlite`):

```
cd backend
npm run seed
npm run dev
```

`npm run seed` creates the admin and three demo films, each seven levels deep (23 to 29 nodes). Skip it for an empty database.

Frontend (port 5173, proxies `/api` to the backend):

```
cd frontend
npm run dev
```

The dev server listens on all interfaces, and the API allows every origin, so other devices on the network can open `http://<your-ip>:5173`. To call the API directly from another origin, set `VITE_API_URL` in `frontend/.env`.

Commands: `npm run typecheck` and `npm run build` in either folder.

## Shared Resources

Frontend:

- `src/styles/tokens.css`: all color, spacing, radius, type, and z-index tokens, light and dark
- `src/components/common/`: Button, IconButton, Icon, Tag, TextField, SelectField, Modal, ConfirmDialog, Banner, Skeleton, EmptyState, ErrorState, TableWrapper, Marquee, ResponsiveLabel, Segmented, PageHead, SectionHead
- `src/state/toast_context.tsx`: toasts (`use_toast`)
- `src/shared/utils/format_text.ts`: title case and sentence case for UI text
- `src/shared/utils/formatters.ts`: dates, numbers, minutes, missing values
- `src/shared/hooks/use_async.ts` and `use_submit.ts`: loading, error, and form submit states
- `src/services/api.ts`: one request helper and one error shape
- `src/config/constants.ts`: option lists, labels, tag colors

Backend:

- `src/structures/story_tree.ts`: the tree (insert, find, path, depth first, level order, height, counts)
- `src/utils/validation.ts`: zod helpers and the password rule
- `src/middleware/auth.ts`: session loading and role guards
- `src/utils/errors.ts`: one error shape for all routes

## Credits

Author: John Ruenz Gregorio
Course: Data Structures and Algorithms, BSIT 2-7
Published: November 27, 2026

## Version History

- v0.3: seven level tree (acts, shots, lines), editable email
- v0.2: profile photo upload
- v0.1: tree module with roles, sqlite storage, story tree view, and shared components
