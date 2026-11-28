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

Set `SEED_ADMIN_PASSWORD` in `array/backend/.env` before the first start. With an empty password a random one is printed once in the console. Then:

```bash
npm run dev
```

To fill the system with demo data, stop the backend once the first start has finished and run this in `array/backend`:

```bash
npm run seed:demo
```

In a second terminal:

```bash
cd array/frontend
npm install
npm run dev
```

- Backend: http://localhost:4009
- Frontend: http://localhost:6009
- The first admin is created on the first start from `SEED_ADMIN_USERNAME` and `SEED_ADMIN_PASSWORD`.
- The database is `backend/data/ayala_parking.sqlite`.
- `npm run seed:demo` adds three attendants (`maria.santos`, `joel.reyes`, `ana.cruz`, password `attendant_123` or `DEMO_PASSWORD`), about 110 paid tickets over the last two weeks, 18 cars parked now and 3 voided tickets. It does nothing if tickets already exist.

## Montino Queue (queue)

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

# Montino Queue
cd queue/backend && npm run typecheck
cd queue/frontend && npm run build
```

## Notes

- Every backend listens on all interfaces, so another device on the same network can reach it through the frontend address.
- The frontends proxy `/api` to their backend, so the session cookie stays on one origin.
- The SQLite files and the uploads are local and are not committed. Delete a database file to recreate it on the next start.
