# Ayala Parking

Array based parking management for a mall.

## About

Ayala Parking runs the entrance and exit of a mall parking lot. An attendant issues a ticket when a vehicle enters, and collects payment when it leaves. Every parking area is a fixed array of numbered slots, and the system gives each new vehicle the first free slot in the matching area.

Roles:

- Attendant: issues tickets, processes exits and payments, views own transactions.
- Admin: everything an attendant does, plus users, vehicle types and rates, areas and slots, settings, voiding tickets, and the activity log.

What it handles:

- Separate areas per vehicle type (car, motorcycle, tricycle, van, and more)
- Ticket at entrance with unique number, plate, slot, time in and attendant
- Payment at exit with grace period, hourly rates, daily maximum, lost ticket fee, PWD and senior discount, VAT included, cash, GCash and card
- Official receipts with print support
- Live occupancy per area, with blocked slots for maintenance
- Activity log of staff actions

Stack: React, TypeScript, Vite on the frontend. Node, Express, TypeScript and SQLite on the backend. CORS is open to all origins.

## Installation

Requires Node 22.13 or newer.

```
cd backend
npm install
cp .env.example .env
npm run dev
```

```
cd frontend
npm install
npm run dev
```

On first start the backend creates the database in `backend/data`, default vehicle types, areas and settings, and one admin account. Set `SEED_ADMIN_PASSWORD` in `.env` before the first start, or read the generated password from the console. It is shown once.

## Usage

- Open `http://localhost:6009` and log in as admin.
- Add attendants in Users, then adjust Rates, Areas and Settings.
- Attendants use Entry to issue tickets and Exit to collect payment.
- Other devices on the same network can open `http://<host_ip>:6009`. The frontend proxies `/api` to the backend on port 4009.
- Money is stored in centavos. Times are stored in UTC and shown in the configured time zone.

## Credits

Author: Eros
Published: 2026-11-27

## Version History

- v0.1: first working version with roles, tickets, payments, receipts, areas, rates, settings and activity log
