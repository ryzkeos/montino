# Film Directory

Film story directory for DSA proposals.

## About

Film Directory keeps the story of a film as a tree that is seven levels deep. You start with the film, add its acts, put the settings inside each act, the scenes inside each setting, the shots inside each scene, the characters who appear in each shot, and the lines they say. Every film page shows how many nodes and how many levels the tree has, and the story can be read as a normal tree or in depth first and level order, the two standard ways to walk a tree.

There are three roles. Viewers can only read, and every new sign up starts as a viewer. Writers can create, edit and delete films and everything inside them. Admins can do all of that and also change the role of a user or disable the account. The backend checks the role on every request, so hiding a button is never the only protection.

Each film has a cast list. A character is created once in the cast and then placed in as many shots as needed, with a note about what they do there and the lines they speak. Deleting an act, setting, scene or shot also deletes everything below it, and the app asks first.

Every user has a profile page. They can change the photo with the edit icon on the picture, which is cropped to a square and shrunk in the browser before it is saved, change their name and email, and change their password. Changing the email asks for the current password.

Dates and times use our own pickers instead of the browser ones, so they look the same everywhere. Button groups and card rows share one Row component that spaces them with an explicit justify, and the dashboard cards share the same width across the row. The backend has three seed commands. `npm run seed` creates the admin (John Ruenz, admin@local.com), `npm run seed:info` adds the demo films and two demo users so the system can be presented, and `npm run seed:reset` wipes the database. The logo in the app and the icon in the browser tab are the same mark, a small tree on an amber tile, and the login page has a seven level tree drawn behind the card. The shared pieces are listed in SHARED_RESOURCES.md, and the setup steps are in INSTALLATION.md at the root of the repository.

## Credits

- Author: ryzkeos
- Published: November 28, 2026
- Course: Data Structures and Algorithms, BSIT 2-7
- Built with: React, TypeScript, Vite, Node.js, Express, SQLite, Zod

## Version history

### v0.1 (2026-11-27)

- Added the tree module with the roles, the SQLite storage and the story tree view.
- Added the backend, the frontend and the shared components.

### v0.2 (2026-11-27)

- Added the profile photo upload, cropped to a square and resized in the browser.
- Dropped the node minimum banner and seeded three films.

### v0.3 (2026-11-28)

- Made the tree seven levels deep with the acts, the shots and the lines.
- Made the email editable, with the current password required for a change.

### v0.4 (2026-11-28)

- Replaced the native date and time inputs with custom pickers.
- Added the Row layout component for button groups, stat rows and card rows.

### v0.5 (2026-11-28)

- Renamed the site to Film Directory.
- Made the dashboard cards share one width across the row.
- Redesigned the profile page with the photo upload, the editable details and the password form.

### v0.6 (2026-11-29)

- Added the seed, seed:info and seed:reset commands for the admin, the demo data and a clean wipe.
- The server no longer creates an admin by itself, so run the seed command once on a new database.
- Set the backend default port to 4005 and redesigned the logo so it matches the browser tab icon.

### v0.7 (2026-11-29)

- Added four more demo films to seed:info, so the film list has seven films across all five statuses, three genres more, two languages and two release dates.
- Every demo film is still seven levels deep.

### v0.8 (2026-11-29)

- Profile page now shows the name, the role tag and the joined date on three rows.
- The photo upload is an edit icon on the lower right of the picture, in place of the upload button.

### v0.9 (2026-11-29)

- Redesigned the logo as a bolder tree on an amber tile that stays readable at tab size, with icon files for the browser tab and for phones.
- Added a seven level tree as the background of the login and sign up pages, with one amber path that draws in when the page opens.
