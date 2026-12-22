# Activity Booking System

Local prototype for a client appointment and activity management assessment. Clients book activities on the mainsite. Staff manage activities and book on behalf of clients in the CMS.

The app runs locally with synthetic data only. It does not need paid services or production credentials.

## Requirements

- Node.js 20 or later
- npm

## Setup

```bash
npm install
npm run seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). If that port is taken, use the URL printed by `next dev`.

### Run on a phone

The phone and the computer must be on the same Wi-Fi. Keep `npm run dev` running, then open the computer's LAN address on the phone. Do not use `localhost` on the phone.

Find the computer IP:

```bash
# macOS
ipconfig getifaddr en0

# Linux
hostname -I

# Windows
ipconfig
```

On macOS, if `en0` has no address, try `en1`. Use the IPv4 address from that command.

Next.js blocks phone requests to development CSS and JavaScript unless that IP is allowed. Add your IP to `allowedDevOrigins` in `next.config.ts`, using the hostname only:

```ts
allowedDevOrigins: ["<your-ip>"],
```

Restart `npm run dev`, then open `http://<your-ip>:3000` on the phone. Replace `<your-ip>` with the address from the command above. If the OS asks whether Node can accept incoming connections, allow it.

`npm run build` and `npm start` do not need `allowedDevOrigins`. The phone still uses the same LAN URL.

`npm run seed` writes the SQLite file at `data/app.db`. WAL mode also creates `data/app.db-wal` and `data/app.db-shm`. The app also seeds an empty database on first request, so seeding is optional after install.

To reset demo data, stop the server, delete `data/app.db`, `data/app.db-wal`, and `data/app.db-shm`, then run `npm run seed` again.

Optional environment variables:

| Variable         | Purpose                                                                    |
| ---------------- | -------------------------------------------------------------------------- |
| `SESSION_SECRET` | HMAC secret for the session cookie. If unset, a local demo secret is used. |
| `SQLITE_PATH`    | Override the SQLite file path. Tests use `:memory:`.                       |

## Demo accounts

All accounts use synthetic data. Password for every account: `password123`.

| Role   | Name       | Email               | Login          |
| ------ | ---------- | ------------------- | -------------- |
| Staff  | Staff User | `staff@example.com` | `/staff/login` |
| Client | Alice Chen | `alice@example.com` | `/login`       |
| Client | Bob Lee    | `bob@example.com`   | `/login`       |

Seeded activities:

- **Morning Yoga** — ten days from today, 10:00–11:00, capacity 2
- **Midday Swim** — ten days from today, 11:00–12:00, capacity 4 (adjacent to yoga, so both can be booked)
- **Past Workshop** — yesterday, 09:00–10:00, capacity 5 (already started)

`/` sends a logged-in client to `/activities` and a guest to `/login`. `/staff` sends a logged-in staff user to `/staff/activities` and a guest to `/staff/login`. Logout is available on both surfaces.

## What you can do

**Clients**

- Log in
- View activities with date, start/end time, and remaining capacity
- Book or cancel an activity
- View personal booking history, including cancelled bookings

**Staff**

- Log in
- Create and edit activities (title, optional description, date, start/end time, capacity)
- View bookings for each activity
- Book or cancel on behalf of a client

## Tests

```bash
npm test
```

Latest result (`vitest run`, 22 Dec 2026):

```
 Test Files  6 passed (6)
      Tests  24 passed (24)
```

Covered rules:

- Full activity is rejected
- Duplicate active booking is rejected
- Overlapping active booking is rejected
- Adjacent slots are allowed
- Booking or cancellation after start is rejected
- Rebooking after cancellation is allowed
- Client cannot cancel another client's booking
- Client history does not include another client's bookings
- Staff booking on behalf of a client still follows capacity rules
- Staff-created booking records the staff user as creator and the client as owner
- Capacity cannot drop below current active bookings
- Activity time edit that would overlap a booked client's other activity is rejected
- Activity start time must be before end time
- Session tokens round-trip, reject tampering, and reject expiry
- Seed creates staff, two clients, and a started activity

## Architecture

One Next.js App Router project with two surfaces:

- Client mainsite: `/login`, `/activities`, `/bookings`
- Staff CMS: `/staff/login`, `/staff/activities`, `/staff/activities/[id]`, `/staff/activities/new`

Request flow:

1. Pages render the UI and submit forms.
2. Server Actions in `app/actions/` read the session, check role, validate input, then call domain logic.
3. Domain modules in `lib/` enforce booking and activity rules and write to SQLite.

`proxy.ts` only does optimistic redirects. Pages and actions still check the session. Hidden buttons are not treated as a security control.

Data is stored in `data/app.db`. SQLite runs in WAL mode, so `data/app.db-wal` and `data/app.db-shm` are created next to it:

- `users` — name, email, password hash, role (`client` or `staff`)
- `activities` — title, description, date, start/end time, capacity
- `bookings` — activity, client, status, `created_by` / `created_at`, `cancelled_by` / `cancelled_at`

A partial unique index allows only one active booking per client and activity. Cancelled rows are excluded, so the same client can book again after cancellation.

Booking, cancellation, and activity updates run in `BEGIN IMMEDIATE` transactions so the capacity, duplicate, and overlap checks happen under a write lock.

Remaining capacity is `capacity` minus the count of active bookings. It is calculated on read and is not stored as its own column.

Passwords are hashed with Node `scrypt`. The session is an HTTP-only cookie signed with HMAC-SHA256. The cookie and signed payload both expire after 1 hour.

## Stack rationale

The assessment asks for persistent storage, a responsive web UI, authentication, server-side authorisation, validation, tests, and a local run with no paid services. The stack is chosen to meet those constraints inside the time box.

- **Next.js + TypeScript** keep the UI, Server Actions, and authorisation in one local app. Client and staff routes live in the same project, so there is no separate API service to deploy for the demo.
- **Server Actions** keep mutations on the server. Login, booking, cancellation, and activity edits all re-check the session before touching data.
- **SQLite (**`better-sqlite3`**)** gives persistent relational storage in a local file. Reviewers do not need PostgreSQL, Docker, or a cloud database. Foreign keys, `CHECK` constraints, a partial unique index, WAL mode, and immediate transactions fit users, activities, and bookings. Tests switch the same schema to in-memory SQLite.
- **Tailwind CSS** keeps the UI usable on desktop and mobile without a component library.
- **Vitest** covers the booking rules without a browser.

This is a prototype stack. SQLite is enough for a local demo; a multi-user deployment would move to a server database.

## Assumptions

Unspecified behaviour is resolved as follows:

- No registration, password reset, or profile editing. Demo accounts are seeded.
- Activity title is required. Description is optional.
- Activities cannot be deleted.
- A client can book or cancel only before the activity starts. Clients can still view started activities.
- Full activities are rejected. There is no waitlist.
- Adjacent slots are allowed. Overlap is checked per client in `Asia/Hong_Kong`.
- Each activity is a single date.
- Cancelling an active booking frees the slot and allows rebooking if the other rules still pass.
- Staff capacity cannot drop below current active bookings.
- Staff date/time edits are rejected if they would overlap another active booking for an already booked client.
- Staff can edit activities that have already started. Booking rules still use the activity start time.
- Staff booking lists show client name and email.
- When staff act for a client, the booking belongs to the client and the staff user is recorded as creator or canceller.
- Client history shows active and cancelled bookings.
- Client sessions cannot enter `/staff/*`. Staff sessions do not use the client booking pages.
- The same booking rules apply to staff acting on behalf of clients.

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

About 2 hours for the initial assessment, including requirement clarification, design, implementation, tests, and README. Later follow-up added SQLite write locking, WAL, the active-booking unique index, and 1-hour session expiry.

## Limitations and next steps

Known limitations:

- No client self-registration
- No activity deletion, waitlist, search, pagination, payments, or notifications
- Session signing uses a local demo secret unless `SESSION_SECRET` is set
- Sessions expire after 1 hour; there is no server-side session store or refresh
- SQLite is a local file, which is enough for this prototype
- Tests cover domain rules; UI flows were checked manually

Recommended next steps:

- Client self-registration
- Audit views for who created or cancelled each booking
- Stronger session secrets, `secure` cookies, and production session settings
- End-to-end tests for the client and staff flows
- Listing pagination to improve performance if data keep growing
