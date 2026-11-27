# Montino Tree

Film story directory for DSA proposals.

## About

Montino Tree turns a film into a navigable tree. The film is the root, settings branch from it, scenes sit under each setting, and characters appear under each scene. Writers build and edit the tree, viewers read it, and admins manage users. Every tree shows its node count and checks it against the minimum of 7 nodes. The story can also be read in depth first order and level order, which are the two standard tree traversals.

Roles:

- admin: everything a writer can do, plus manage user roles and access
- writer: create, edit, and delete films, settings, scenes, characters, and appearances
- viewer: read only (default for new sign ups)

Every user can upload a profile photo from the profile page. It is cropped to a square, resized to 256 pixels in the browser, and stored in the sqlite database.

Tree levels:

1. film
2. setting (interior, exterior, mixed)
3. scene (number, title, time of day, duration, shoot date, status, summary)
4. character appearance (role in scene, notes, linked to a film cast member)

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

`npm run seed` creates the admin and one demo film with 11 nodes. Skip it for an empty database.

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

- v0.2: profile photo upload
- v0.1: tree module with roles, sqlite storage, story tree view, and shared components
