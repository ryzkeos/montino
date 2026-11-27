# Montino

Two Data Structures and Algorithms projects: Storyroot, a film story tree, and Ayala Parking, an array based parking system.

## About

This repository holds two projects for the Montino section.

The Tree project is Storyroot, a film story directory. A film is the root, the settings branch from it, the scenes sit under each setting and the characters appear under each scene. Writers build and edit the tree, viewers read it and admins manage the users. Every tree shows its node count, the story can be read in depth first order and in level order, and the seed script fills the database with three films. It lives in the tree folder.

The Array project is Ayala Parking, a parking management system for a mall. An attendant issues a ticket when a vehicle enters and collects the payment when it leaves, and every parking area is a fixed array of numbered slots where each new vehicle takes the first free slot in the matching area. The roles are attendant and admin, the payment covers the grace period, the hourly rates, the daily maximum, the lost ticket fee and the discounts, and the receipt is an official receipt with print support. It lives in the array folder.

Both use the same shape. The backend is Node and Express with TypeScript over a local SQLite file, the frontend is React, TypeScript and Vite, and the roles are enforced by the backend only. The frontend proxies the api to the backend, so another device on the same network needs one address only.

## Credits

- Author: ryzkeos
- Published: November 27, 2026
- Course: Data Structures and Algorithms, BSIT 2-7
- Part of the Arkeos ecosystem
- Built with: React, TypeScript, Vite, Node.js, Express, SQLite, Zod

## Version history

### v0.1 (2026-11-27)

- Added Storyroot, the tree project, with the tree module, the roles, the SQLite storage and the story tree view.
- Added Ayala Parking, the array project, with the roles, the tickets, the payments, the receipts, the areas, the rates, the settings and the activity log.

### v0.2 (2026-11-27)

- Added the profile photo upload to Storyroot, renamed the site to Storyroot and seeded three films.
