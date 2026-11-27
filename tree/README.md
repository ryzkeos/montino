# Storyroot

Film story directory for DSA proposals.

## About

Storyroot turns a film into a navigable tree. The film is the root, the settings branch from it, the scenes sit under each setting, and the characters appear under each scene. Writers build and edit the tree, viewers read it, and admins manage the users. Every tree shows its node count. The story can also be read in depth first order and level order, which are the two standard tree traversals.

The roles are admin, writer and viewer, and they are enforced by the backend. The admin can do everything a writer can do and also manages the user roles. The writer creates, edits and deletes the films, the settings, the scenes, the characters and the appearances. The viewer reads only and is the default for a new sign up.

The four levels of the tree are the film, the setting with its interior, exterior or mixed kind, the scene with the number, the title, the time of day, the duration, the shoot date, the status and the summary, and the character appearance with the role in the scene, the notes and the link to a film cast member. The tree module handles the insert, the find, the path, the depth first and the level order walks, the height and the counts.

Every user can upload a profile photo from the profile page. It is cropped to a square, resized to 256 pixels in the browser, and stored in the SQLite database. The backend runs on port 4000 with the database file at backend/data/tree.sqlite, and the frontend runs on 5173 and proxies the api to the backend. The dev server listens on all interfaces and the api allows every origin, so other devices on the network can open the app at the computer address. The seed script fills the database with three films so the tree has something to show on the first start.

## Credits

- Author: ryzkeos
- Published: November 27, 2026
- Course: Data Structures and Algorithms, BSIT 2-7
- Built with: React, TypeScript, Vite, Node.js, Express, SQLite, Zod

## Version history

### v0.1 (2026-11-27)

- Added the tree module with the roles, the SQLite storage and the story tree view.
- Added the backend, the frontend and the shared components.

### v0.2 (2026-11-27)

- Added the profile photo upload, cropped to a square and resized to 256 pixels in the browser.
- Renamed the site to Storyroot and dropped the node minimum banner.
- Seeded three films so the tree has content on the first start.
