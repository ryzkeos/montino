# Next Call

Actor and director schedule planner.

## About

Next Call helps a film handler keep actor and director schedules in order. Every actor and director has a profile with contact details, city, genres, languages, experience and daily rate. Movies hold their date range and location. Bookings place a person on a movie with a date, time and place, and the system blocks any overlap for the same person.

People who are free for future projects join a first in, first out queue, one line for actors and one for directors. When a movie needs someone, the handler assigns the next free person from the front of the line and a booking is created in one step.

The queue is a real linked list queue (`backend/src/shared/data_structures/queue.ts`) with enqueue, dequeue, peek, size, and a dequeue that skips people who are not free while keeping the order of everyone else.

The roles are handler, director and actor. The handler sees and manages everything: the people, the movies, the bookings, the queue and the assignments. The director and the actor see their own schedule, confirm their own bookings, edit their own profile, join or leave the queue, and see the movie list and the queue.

Dates and times use custom pickers that look the same in every browser. Rows that hold only buttons, tabs or cards use one shared Row layout and stretch across the full width of their parent, even on a phone, and tables keep a minimum and a maximum height.

Everyone can open the profile page to upload and crop a photo, change the username and email, change the password and edit their details. The photo is cropped in the browser, kept small and stored in the database.

The backend runs on port 4012 and the frontend on 6012. Both listen on all network interfaces, the frontend proxies the api to the backend, and the backend accepts requests from any origin, so another device on the same network can open the app at the computer address. The seed commands can fill the database with demo movies, people, bookings and queue entries.

## Usage

Run these in `backend` after `npm install`. The handler name, username, email and password come from `HANDLER_NAME`, `HANDLER_USERNAME`, `HANDLER_EMAIL` and `HANDLER_PASSWORD` in `.env`.

- `npm run seed` creates the handler account, or resets its password if it exists. Default login: `admin@local.com` and `admin777`, shown as John Ruenz.
- `npm run seed:info` adds the full demo data: 12 actors and directors, 5 movies, 9 bookings, both queues, and demo logins for an actor (`marco_v`), an actor (`lea_s`) and a director (`jun_a`) with the password `demo1234`. It does nothing if demo data already exists.
- `npm run seed:reset` deletes the database files. Stop the backend first, then run `npm run seed` again. In production it needs `--force`.

## Credits

- Author: ryzkeos
- Published: November 28, 2026
- Course: Data Structures and Algorithms, BSIT 2-7
- Built with: React, TypeScript, Vite, Node.js, Fastify, SQLite, Zod

## Version history

### v0.1 (2026-11-27)

- Added the roles for the handler, the director and the actor.
- Added the people, the movies and the bookings with the overlap check.
- Added the first in, first out queue for actors and directors.
- Added the assign next action that books the first free person from the queue.

### v0.2 (2026-11-28)

- Replaced the native date and time inputs with custom pickers.
- Added the shared Row layout for rows of the same kind.

### v0.3 (2026-11-28)

- Added the profile page with photo upload and crop, account, password and details editing.
- Made navigation, button rows and card rows fill the width of their parent on every screen size.
- Gave tables a minimum and maximum height, and equal height when tables share a row.

### v0.4 (2026-11-29)

- Added the `seed`, `seed:info` and `seed:reset` commands for the handler account, the demo data and a clean wipe.
- Added a display name for accounts without an actor or director profile, shown for the handler.

### v0.5 (2026-11-29)

- Renamed the project from Montino Queue to Next Call, after the Assign Next action that calls the person at the front of the line.
- Added a new logo and used it as the browser tab icon on a coloured background.
- Redesigned the login and sign up pages with a queue preview, and made Assign Next the main action of the queue page.
- Moved the photo upload to an edit icon at the lower right of the avatar and removed the remove button.
