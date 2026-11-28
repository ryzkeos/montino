# Ayala Parking

Array based parking management for a mall.

## About

Ayala Parking runs the entrance and exit of a mall parking lot. An attendant issues a ticket when a vehicle enters and collects the payment when it leaves. Every parking area is a fixed array of numbered slots, and the system gives each new vehicle the first free slot in the matching area.

The roles are attendant and admin, and they are enforced by the backend. The attendant issues the tickets, processes the exits and the payments and views their own transactions. The admin can do everything an attendant does and also manages the users, the vehicle types and the rates, the areas and the slots, the settings, the voided tickets and the activity log.

The lot has a separate area per vehicle type: car, motorcycle, tricycle, van and more. A ticket at the entrance carries a unique number, the plate, the slot, the time in and the attendant. The payment at the exit covers the grace period, the hourly rates, the daily maximum, the lost ticket fee, the PWD and senior discount and the VAT, and it is taken by cash, GCash or card. The receipt is an official receipt with print support. The occupancy is shown live per area, and a slot can be blocked for maintenance.

On the dashboard the attendant clicks a free slot to open the entry window and an occupied slot to open the exit window. The vehicles page can also start an entry in the first free slot and open the exit window for any parked ticket. Every user can edit the name and the email, upload a profile photo and change the password from the profile page.

The money is stored in centavos. The times are stored in UTC and shown in the configured time zone. The frontend runs on port 6009 and proxies the api to the backend on port 4009, and the cors is open to all origins, so another device on the same network opens the app at the host address. On the first start the backend creates the database in backend/data with the default vehicle types, the areas, the settings and one admin account, and the seed admin password is either set in the env file or generated and shown once in the console.

The settings page and the buttons span the full width of their parent.

## Credits

- Author: ryzkeos
- Published: November 27, 2026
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