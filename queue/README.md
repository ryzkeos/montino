# Montino

Actor and director schedule planner

## About

Montino helps a film handler keep actor and director schedules in order. Every actor and director has a profile with contact details, city, genres, languages, experience, and daily rate. Movies hold their date range and location. Bookings place a person on a movie with a date, time, and place, and the system blocks any overlap for the same person.

People who are free for future projects join a first in, first out queue, one line for actors and one for directors. When a movie needs someone, the handler assigns the next free person from the front of the line and a booking is created in one step.

Dates and times use custom pickers that look the same in every browser, and rows of buttons, tabs, and cards use one shared Row layout.

The queue is a real linked list queue (`backend/src/shared/data_structures/queue.ts`) with enqueue, dequeue, peek, size, and a dequeue that skips people who are not free while keeping the order of everyone else.

Roles:

- handler: sees and manages everything (people, movies, bookings, queue, assignments)
- director and actor: see their own schedule, confirm their own bookings, edit their own profile, join or leave the queue, and see the movie list and the queue

## Installation

Needs Node.js 22 or newer.

```
cd queue/backend
cp .env.example .env
npm install
npm run seed
npm run dev
```

```
cd queue/frontend
cp .env.example .env
npm install
npm run dev
```

The backend runs on port 4000 and the frontend on port 5173. Both listen on all network interfaces, and the backend accepts requests from any origin, so other devices on the same network can open `http://<your_ip>:5173`.

`npm run seed` adds demo movies, people, bookings, and queue entries. Skip it for an empty start.

## Usage

Log in as the handler with the username and password from `backend/.env` (default `handler` and `change_me_123`, change it). Actors and directors create their own account from the sign up page.

Handler flow:

1. add movies and people
2. add bookings, or open the queue and add free people
3. press Assign Next, pick the movie, date, time, and place, and the first free person in the chosen line is booked

Build for production:

```
cd queue/backend && npm run build && npm start
cd queue/frontend && npm run build && npm run preview
```

Shared components and helpers are listed in `SHARED_RESOURCES.md`.

## Credits

Author: arkeos-kzenon
Published: 2026-11-27

## Version History

- v0.1: first version of the queue module (roles, people, movies, bookings, fifo queue, assignment)
- v0.2: custom date and time pickers instead of native inputs, the shared Row layout for same type rows
