# Installation

How to set up and run each system in this repository.

## Prerequisites

- Node.js 22 or newer and npm.
- No database server is needed. Every system uses a local SQLite file that is created on the first start.

Each system is independent. Run only the one you need.

## Story Root (tree)

```bash
cd tree/backend
npm install
cp .env.example .env
```

Set `ADMIN_NAME`, `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `tree/backend/.env`, then:

```bash
npm run seed
npm run dev
```

To fill the system with mock data for a presentation, stop the backend and run this in `array/backend`:

```bash
npm run seed:info
```

To wipe the whole database and start again, stop the backend and run:

```bash
npm run seed:reset
```

In a second terminal:

```bash
cd tree/frontend
npm install
npm run dev
```

- Backend: http://localhost:4005
- Frontend: http://localhost:6005
- The first admin is created from the values in `.env`.
- `npm run seed` fills the database with three films that are each seven levels deep.
- The database is `backend/data/tree.sqlite`. A database made by the older four level version is rebuilt on the next start.

## Ayala Parking (array)

```bash
cd array/backend
npm install
cp .env.example .env
```

Create the admin account, then start the backend:

```bash
npm run seed
npm run dev
```

To fill the system with mock data for a presentation, stop the backend and run this in `array/backend`:

```bash
npm run seed:info
```

To wipe the whole database and start again, stop the backend and run:

```bash
npm run seed:reset
```

In a second terminal:

```bash
cd array/frontend
npm install
npm run dev
```

- Backend: http://localhost:4009
- Frontend: http://localhost:6009
- `npm run seed` creates the admin John Ruenz with the email `admin@local.com` and the password `admin777`. Run it again at any time to put those credentials back. The login takes the email or the username `admin`. Change them with `SEED_ADMIN_NAME`, `SEED_ADMIN_EMAIL`, `SEED_ADMIN_USERNAME` and `SEED_ADMIN_PASSWORD` in `array/backend/.env`.
- `npm run seed:info` adds the admin if it is missing, then three attendants (`maria.santos`, `joel.reyes`, `ana.cruz`, password `attendant_123` or `DEMO_PASSWORD`), about 110 paid tickets over the last two weeks, 18 cars parked now, 3 voided tickets and the branch address and TIN for the receipts. It does nothing if tickets already exist, so run `npm run seed:reset` first for a fresh set.
- `npm run seed:reset` deletes the database file and everything in it, including the users and the photos. It refuses to run when `NODE_ENV` is `production` unless `--force` is added.
- The database is `backend/data/ayala_parking.sqlite`. The first start of the backend on an empty database still creates the defaults and one admin, with the password from `SEED_ADMIN_PASSWORD` or a random one shown once.

## Next Call (queue)

```bash
cd queue/backend
npm install
cp .env.example .env
```

Set `HANDLER_USERNAME`, `HANDLER_EMAIL` and `HANDLER_PASSWORD` in `queue/backend/.env`, then:

```bash
npm run seed
npm run dev
```

To fill the system with mock data for a presentation, stop the backend and run this in `array/backend`:

```bash
npm run seed:info
```

To wipe the whole database and start again, stop the backend and run:

```bash
npm run seed:reset
```

In a second terminal:

```bash
cd queue/frontend
npm install
npm run dev
```

- Backend: http://localhost:4012
- Frontend: http://localhost:6012
- Handler account: the username and password from `.env` (the example uses `handler` / `change_me_123`, change it).
- Actors and directors create their own account from the sign up page.
- `npm run seed` adds demo movies, people, bookings and queue entries. Skip it for an empty start.
- The database is `backend/data/montino_queue.db`.

## Checks

```bash
# Story Root
cd tree/backend && npm run typecheck
cd tree/frontend && npm run build

# Ayala Parking
cd array/backend && npm run typecheck
cd array/frontend && npm run build

# Next Call
cd queue/backend && npm run typecheck
cd queue/frontend && npm run build
```

## Notes

- Every backend listens on all interfaces, so another device on the same network can reach it through the frontend address.
- The frontends proxy `/api` to their backend, so the session cookie stays on one origin.
- The SQLite files and the uploads are local and are not committed. Delete a database file to recreate it on the next start.
