# Ayala Parking

Array based parking management for a mall.

## About

Ayala Parking runs the entrance and exit of a mall parking lot. An attendant issues a ticket when a vehicle enters and collects the payment when it leaves. Every parking area is a fixed array of numbered slots, and the system gives each new vehicle the first free slot in the matching area.

The roles are attendant and admin, and they are enforced by the backend. The attendant issues the tickets, processes the exits and the payments and views their own transactions. The admin can do everything an attendant does and also manages the users, the vehicle types and the rates, the areas and the slots, the settings, the voided tickets and the activity log.

The lot has a separate area per vehicle type: car, motorcycle, tricycle, van and more. A ticket at the entrance carries a unique number, the plate, the slot, the time in and the attendant. The payment at the exit covers the grace period, the hourly rates, the daily maximum, the lost ticket fee, the PWD and senior discount and the VAT, and it is taken by cash, GCash or card. The receipt is an official receipt with print support. The occupancy is shown live per area, and a slot can be blocked for maintenance.

On the dashboard the attendant clicks a free slot to open the entry window and an occupied slot to open the exit window. The vehicles page can also start an entry in the first free slot and open the exit window for any parked ticket. Every user can edit the name, the username and the email, change the password and set a profile photo from the profile page. The photo is dropped on the photo card or picked with the browse button, shown as a preview first and only saved when the user confirms it.

The money is stored in centavos. The times are stored in UTC and shown in the configured time zone. The frontend runs on port 6009 and proxies the api to the backend on port 4009, and the cors is open to all origins, so another device on the same network opens the app at the host address. On the first start the backend creates the database in backend/data with the default vehicle types, the areas and the settings. Three scripts take care of the data: `npm run seed` creates the admin John Ruenz (admin@local.com, password admin777) who can log in with the email or the username, `npm run seed:info` fills the system with mock tickets, payments and attendants for a presentation, and `npm run seed:reset` wipes the database.

Rows made only of buttons or only of cards, such as the button groups, the main navigation, the stat cards and the area cards, share the full width of their parent on every screen size with one small gap between them, and the cards in the same row have the same height. The tables keep a minimum and a maximum height. The dates are picked with a custom calendar window, and no native browser date, time or select drawing is used.

The shared parts live in `frontend/src` and are reused by every page: the Row that lays out same kind children with an explicit justify, the portal popover that flips above when there is no room and becomes a bottom sheet under 40rem, the custom date, time and date and time pickers, the selects with a custom chevron, the logo, the modal, the buttons, the icons and the fields, the date and time parsing helpers, the text and number formatters and the design tokens.

## Credits

- Author: ryzkeos
- Published: November 28, 2026
- Built with: React, TypeScript, Vite, Node.js, Express, SQLite

## Version history

### v0.1 (2026-11-27)

- Added the roles, the tickets and the payments with the receipts.
- Added the areas per vehicle type, the slot assignment, the rates and the settings.
- Added the live occupancy, the blocked slots and the activity log.

### v0.2 (2026-11-27)

- Replaced the entry and exit pages with entry and exit windows opened from the dashboard slots.
- Added the editable profile with the email and the profile photo upload.
- Made the settings page and the buttons span the full width of their parent.

### v0.3 (2026-11-28)

- Added the Row component and moved every button group, navigation, stat row and card row to it.
- Added the popover, the custom date field, the custom time field and the date and time field, and removed the native date inputs.
- Hid the native arrows, spinners and clear buttons with one global css block.

### v0.4 (2026-11-29)

- Made the navigation, the button groups and the card rows fill the whole width of their parent, also on small screens.
- Gave the tables a minimum and a maximum height and made the cards in a row the same height.
- Redesigned the profile page with a new photo card that has a drop area and a preview, and made the username editable.

### v0.5 (2026-11-29)

- Moved the page numbers of the pager between the previous and next buttons and made the whole row fill the width of its parent.
- Let the login take the email or the username.
- Added the seed, seed:info and seed:reset scripts.

### v0.6 (2026-11-29)

- Redesigned the logo as a P that ends in a row of slots, and used it in the header and on the login page.
- Updated the browser tab icon with the same logo on a blue background, with png copies for older browsers and phones.
- Redesigned the login page with a brand panel, a live slot preview and a cleaner card that works on every screen size.
