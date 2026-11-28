# Montino Queue

Actor and director schedule planner.

## About

Montino Queue helps a film handler keep actor and director schedules in order. Every actor and director has a profile with contact details, city, genres, languages, experience and daily rate. Movies hold their date range and location. Bookings place a person on a movie with a date, time and place, and the system blocks any overlap for the same person.

People who are free for future projects join a first in, first out queue, one line for actors and one for directors. When a movie needs someone, the handler assigns the next free person from the front of the line and a booking is created in one step.

The queue is a real linked list queue (`backend/src/shared/data_structures/queue.ts`) with enqueue, dequeue, peek, size, and a dequeue that skips people who are not free while keeping the order of everyone else.

The roles are handler, director and actor. The handler sees and manages everything: the people, the movies, the bookings, the queue and the assignments. The director and the actor see their own schedule, confirm their own bookings, edit their own profile, join or leave the queue, and see the movie list and the queue.

Dates and times use custom pickers that look the same in every browser, and rows of buttons, tabs and cards use one shared Row layout.

The backend runs on port 4012 and the frontend on 6012. Both listen on all network interfaces, the frontend proxies the api to the backend, and the backend accepts requests from any origin, so another device on the same network can open the app at the computer address. The seed adds demo movies, people, bookings and queue entries.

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
