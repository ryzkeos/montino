# Montino

The Montino Tree project: a film story directory built on a tree structure.

## About

This repository holds Montino Tree, a film story directory for the Data Structures and Algorithms proposals. A film is the root, the settings branch from it, the scenes sit under each setting and the characters appear under each scene. Writers build and edit the tree, viewers read it and admins manage the users. The whole project lives in the tree folder: the backend with the tree module and the roles, the frontend with the story tree view, and the shared components that both sides use.

Every tree shows its node count and checks it against the minimum of seven nodes. The story can also be read in depth first order and in level order, which are the two standard tree traversals. The four levels are the film, the setting with its interior, exterior or mixed kind, the scene with the number, the title, the time of day, the duration, the shoot date, the status and the summary, and the character appearance with the role in the scene, the notes and the link to a film cast member.

The roles are admin, writer and viewer, and they are enforced by the backend. The admin can do everything a writer can do and also manages the user roles. The writer creates, edits and deletes the films, the settings, the scenes, the characters and the appearances. The viewer reads only and is the default for a new sign up.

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
