# Montino

Three Data Structures and Algorithms projects: Storyroot, a film story tree, Ayala Parking, an array based parking system, and Montino Queue, a queue based schedule planner for actors and directors.

## About

This repository holds three projects for the Montino section.

The Tree project is Storyroot, a film story directory. A film is the root, the settings branch from it, the scenes sit under each setting and the characters appear under each scene. Writers build and edit the tree, viewers read it and admins manage the users. Every tree shows its node count, the story can be read in depth first order and in level order, and the seed script fills the database with three films. It lives in the tree folder.

The Array project is Ayala Parking, a parking management system for a mall. An attendant issues a ticket when a vehicle enters and collects the payment when it leaves, and every parking area is a fixed array of numbered slots where each new vehicle takes the first free slot in the matching area. The roles are attendant and admin, the payment covers the grace period, the hourly rates, the daily maximum, the lost ticket fee and the discounts, and the receipt is an official receipt with print support. On the dashboard the attendant clicks a free slot to open the entry window and an occupied slot to open the exit window. Every user can edit the name and the email, upload a profile photo and change the password from the profile page. The settings page and the buttons span the full width of their parent. It lives in the array folder.

The Queue project is Montino Queue, a schedule planner for actors and directors. A handler keeps the movies, the people and the bookings, and the system blocks any overlap for the same person. People who are free for future projects join a first in, first out queue, one line for actors and one for directors, and the handler assigns the next free person from the front of the line to a movie in one step. The queue is a real linked list queue written for this project. The roles are handler, director and actor. It lives in the queue folder.

All three use the same shape. The backend is Node with TypeScript over a local SQLite file (Express for tree and array, Fastify for queue), the frontend is React, TypeScript and Vite, and the roles are enforced by the backend only. The frontend proxies the api to the backend, so another device on the same network needs one address only.

## Credits

- Author: ryzkeos
- Published: November 27, 2026
- Course: Data Structures and Algorithms, BSIT 2-7
- Part of the Arkeos ecosystem
- Built with: React, TypeScript, Vite, Node.js, Express, Fastify, SQLite, Zod

## Version history

### v0.1 (2026-11-27)

- Added Storyroot, the tree project, with the tree module, the roles, the SQLite storage and the story tree view.
- Added Ayala Parking, the array project, with the roles, the tickets, the payments, the receipts, the areas, the rates, the settings and the activity log.

### v0.2 (2026-11-27)

- Added the profile photo upload to Storyroot, renamed the site to Storyroot and seeded three films.
- Added the slot entry and exit windows to Ayala Parking, the editable profile with email and photo, and the full-width settings page.

### v0.3 (2026-11-27)

- Added Montino Queue, the queue project, with the roles, the people, the movies, the bookings, the first in, first out queue and the assignment from the queue.

### v0.4 (2026-11-28)

- Queue: replaced the native date and time inputs with custom pickers and added the shared Row layout for rows of the same kind.
