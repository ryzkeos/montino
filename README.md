# Montino

Three Data Structures and Algorithms projects: Story Root, a film story tree, Ayala Parking, an array based parking system, and Next Call, a queue based schedule planner for actors and directors.

## About

This repository holds three projects for the Montino section.

The Tree project is Story Root, a film story directory. The tree runs seven levels deep: the film, the act, the setting, the scene, the shot, the character and the line. Writers build and edit the tree, viewers read it and admins manage the users. Every tree shows its node count and its number of levels, the story can be read in depth first order and in level order, and the seed script fills the database with three films that are each seven levels deep. Every user can upload a profile photo and edit the name, the email and the password, and a new email needs the current password. It lives in the tree folder.

The Array project is Ayala Parking, a parking management system for a mall. An attendant issues a ticket when a vehicle enters and collects the payment when it leaves, and every parking area is a fixed array of numbered slots where each new vehicle takes the first free slot in the matching area. The roles are attendant and admin, the payment covers the grace period, the hourly rates, the daily maximum, the lost ticket fee and the discounts, and the receipt is an official receipt with print support. On the dashboard the attendant clicks a free slot to open the entry window and an occupied slot to open the exit window. Every user can edit the name and the email, upload a profile photo and change the password from the profile page. The settings page and the buttons span the full width of their parent. It lives in the array folder.

The Queue project is Next Call, a schedule planner for actors and directors. A handler keeps the movies, the people and the bookings, and the system blocks any overlap for the same person. People who are free for future projects join a first in, first out queue, one line for actors and one for directors, and the handler assigns the next free person from the front of the line to a movie in one step. The queue is a real linked list queue written for this project. The roles are handler, director and actor, and the dates and times use custom pickers with the shared Row layout. It lives in the queue folder.

All three use the same shape. The backend is Node with TypeScript over a local SQLite file (Express for tree and array, Fastify for queue), the frontend is React, TypeScript and Vite, and the roles are enforced by the backend only. The frontend proxies the api to the backend, so another device on the same network needs one address only.

## Credits

- Author: ryzkeos
- Published: November 28, 2026
- Course: Data Structures and Algorithms, BSIT 2-7
- Part of the Arkeos ecosystem
- Built with: React, TypeScript, Vite, Node.js, Express, Fastify, SQLite, Zod

## Version history

### v1.0.0 (2026-11-30)

- Released Story Root, Ayala Parking and Next Call together as v1.0.0.

### v0.1 (2026-11-27)

- Added Storyroot, the tree project, with the tree module, the roles, the SQLite storage and the story tree view.
- Added Ayala Parking, the array project, with the roles, the tickets, the payments, the receipts, the areas, the rates, the settings and the activity log.

### v0.2 (2026-11-27)

- Added the profile photo upload to Storyroot, renamed the site to Storyroot and seeded three films.
- Added the slot entry and exit windows to Ayala Parking, the editable profile with email and photo, and the full-width settings page.

### v0.3 (2026-11-27)

- Added Montino Queue, the queue project, with the roles, the people, the movies, the bookings, the first in, first out queue and the assignment from the queue.

### v0.4 (2026-11-28)

- Made the Story Root tree seven levels deep with the acts, the shots and the lines, and renamed the site to Story Root.
- Made the email editable in Story Root, with the current password required for a change.
- Replaced the native date and time inputs in Montino Queue with custom pickers and added the shared Row layout.

### v0.5 (2026-11-28)

- Added the Row component to Ayala Parking and moved every button group, the navigation, the stat row and the card row to it.
- Added the popover, the custom date field, the custom time field and the date and time field to Ayala Parking, and removed the native date inputs.
- Hid the native arrows, spinners and clear buttons in Ayala Parking with one global css block.

### v0.6 (2026-11-28)

- Added the custom date and time pickers and the shared Row layout to Story Root, and renamed the component files to snake case.

### v0.7 (2026-11-29)

- Renamed the queue project from Montino Queue to Next Call, after the action it is built around, calling the next person in line.
- Gave Next Call a new logo with its own browser tab icon, and a new login and sign up page with a live preview of the queue.
- Moved the photo upload on the profile page to an edit icon on the avatar and removed the remove button.
