# Activity Booking System

Local prototype for a client appointment and activity management assessment. Clients book on the mainsite. Staff manage activities and book on behalf of clients in the CMS.

## Setup

```bash
npm install
npm run seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). If that port is taken, use the URL printed by `next dev`.

The app also seeds an empty database on first request, so `npm run seed` is optional after install.

## Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Staff | `staff@example.com` | `password123` |
| Client | `alice@example.com` | `password123` |
| Client | `bob@example.com` | `password123` |

Client login: `/login`  
Staff login: `/staff/login`

## Tests

```bash
npm test
```

Latest result:

```
 Test Files  6 passed (6)
      Tests  23 passed (23)
```

Covered rules include capacity, duplicate active bookings, overlapping times, adjacent slots, start-time lock, rebooking after cancel, client privacy, staff-on-behalf rules, and activity edit constraints.

## Architecture

One Next.js App Router project with two surfaces:

- Client mainsite: `/login`, `/activities`, `/bookings`
- Staff CMS: `/staff/login`, `/staff/activities`, `/staff/activities/[id]`

Server Actions authenticate and authorise, then call a shared domain layer in `lib/`. SQLite stores users, activities, and bookings in `data/app.db`. Remaining capacity is calculated from active bookings. `proxy.ts` only does optimistic redirects; pages and actions still check the session.

## Stack rationale

- Next.js + TypeScript keep UI, server actions, and authorisation in one local app.
- SQLite gives persistent storage with no paid service or production credentials.
- Tailwind keeps the UI responsive without a component library.
- Vitest covers the booking rules without needing a browser.

## Assumptions

- No registration, password reset, or profile editing. Demo accounts are seeded.
- Activity title is required. Description is optional.
- Activities cannot be deleted.
- A client can book or cancel only before the activity starts.
- Full activities are rejected. There is no waitlist.
- Adjacent slots are allowed. Overlap is checked per client in `Asia/Hong_Kong`.
- Each activity is a single date.
- Cancelling an active booking frees the slot and allows rebooking.
- Staff capacity cannot drop below current active bookings.
- Staff date/time edits are rejected if they would overlap another active booking for an already booked client.
- Staff booking lists show client name and email.
- When staff act for a client, the booking belongs to the client and the staff user is recorded as creator or canceller.
- Client history shows active and cancelled bookings.

## AI usage

Cursor Grok 4.7 was used to read the assessment brief, clarify requirements, write the design and implementation plan, generate code, and help verify flows.

Verification:

- Unit tests for the principal business rules
- `npm run build`
- Manual browser checks for client booking, cancel, rebook, staff create/edit, staff booking on behalf of a client, capacity edit rejection, and role redirects

Errors found and corrected during implementation:

- Vitest 5 required `@types/node@24` instead of the scaffolded `@types/node@20`
- `cancelBooking` return typing failed `next build`
- Cache Components blocked prerendering of `/` until session reads were wrapped in `Suspense`

## Time spent

About 2 hours, including requirement clarification, design, implementation, tests, and README.

## Limitations and next steps

- No client self-registration
- No activity deletion, waitlist, search, pagination, payments, or notifications
- Session signing uses a local demo secret unless `SESSION_SECRET` is set
- SQLite is a local file, which is enough for this prototype
- Next steps: registration, audit views, stronger session secrets, and end-to-end tests
