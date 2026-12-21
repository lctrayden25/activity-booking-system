# Client Appointment & Activity Management System

Date: 2026-12-21  
Status: Approved

## Purpose

Build a local prototype for a company that offers bookable activities to registered clients. Clients book on a mainsite. Staff manage activities and book on behalf of clients in a CMS. The work is a recruitment assessment: correctness, authorisation, and documented judgement matter more than visual polish.

Time box: 4 hours of active work, including testing and documentation. Incomplete work is acceptable when limitations and priorities are written down.

## Stack

- Next.js App Router, TypeScript, Tailwind CSS
- SQLite for persistent local storage
- Server Actions for mutations
- Shared domain module for booking and activity rules
- Synthetic seed data only
- Runs locally with no paid services or production credentials

## Surfaces

One Next.js application with two route groups.

### Client mainsite

- `/login`
- `/activities`
- `/bookings`

Clients log in, view activities with date, start/end time, and remaining capacity, make or cancel a booking, and view their own booking history.

### Staff CMS

- `/staff/login`
- `/staff/activities`
- `/staff/activities/[id]`

Staff log in, create and edit activities, view bookings for each activity, and make or cancel bookings on behalf of clients. The activity booking list shows active and cancelled bookings, with client name and email.

Client sessions cannot enter `/staff/*`. Staff sessions do not use the client booking pages.

`/` sends a logged-in client to `/activities` and a guest to `/login`. `/staff` sends a logged-in staff user to `/staff/activities` and a guest to `/staff/login`. Logout is available on both surfaces so the demo can switch accounts.

Clients can view started activities, but booking and cancellation stay blocked after start.

## Architecture

Three layers:

1. UI renders pages and submits forms.
2. Server Actions authenticate the session, check role, validate input, then call domain logic.
3. Domain logic and SQLite enforce capacity, duplicate bookings, overlapping times, activity start rules, activity edit rules, and audit fields.

All authorisation and business rules run on the server. Hidden buttons are not a security control.

## Data model

### `users`

- `id`
- `name`
- `email`
- `passwordHash`
- `role`: `client` | `staff`

### `activities`

- `id`
- `title` (required)
- `description` (optional)
- `date`
- `startTime`
- `endTime`
- `capacity`

### `bookings`

- `id`
- `activityId`
- `clientId`
- `status`: `active` | `cancelled`
- `createdBy`
- `createdAt`
- `cancelledBy`
- `cancelledAt`

Remaining capacity is `capacity` minus the count of active bookings for that activity. It is not stored as its own column.

## Authentication and accounts

- Separate login pages: clients at `/login`, staff at `/staff/login`.
- No registration, password reset, or profile editing.
- Demo staff and client accounts are created by seed data.
- Passwords are stored hashed.
- Sessions identify both user id and role, stored in an HTTP-only cookie.

## Booking rules

These rules apply equally to a client acting for themselves and to staff acting for a client.

- A booking is allowed only when the activity has not started.
- After an activity has started, new bookings and cancellations are rejected.
- Active bookings cannot exceed activity capacity. A full activity is rejected. There is no waitlist.
- A client cannot have two active bookings for the same activity.
- After cancellation, the same client may book the same activity again if the other rules still pass.
- A client cannot have overlapping active bookings. Adjacent slots are allowed: an activity ending at 11:00 and another starting at 11:00 do not overlap.
- Overlap is evaluated per client across activities, using date plus start/end time in `Asia/Hong_Kong`.
- Each activity occupies a single date.

## Activity edit rules

Staff can create and edit activities, including activities that have already started. Booking rules still use the activity start time. Staff cannot delete activities. Seed data may include a started activity so the start-time rule can be demonstrated.

When an activity already has active bookings:

- Capacity cannot be set below the current active booking count.
- A date or time change is rejected if it would cause any existing booked client to overlap another active booking.

## Authorisation and privacy

- A client can read and cancel only their own bookings.
- A client cannot read another client's personal information or booking records.
- Staff can list clients by name and email, view bookings for any activity, and create or cancel bookings for any client.
- When staff act for a client, the booking belongs to that client. `createdBy` or `cancelledBy` records the staff user who performed the action.

## History

Client booking history shows both active and cancelled bookings, with status labelled.

## Audit

Every booking stores who created it and when. A cancelled booking also stores who cancelled it and when.

## Validation and errors

Server-side validation covers required fields, time order (`startTime` < `endTime`), positive capacity, known activity and client ids, and role checks.

Failed actions are rejected and the reason is shown. Successful actions write to SQLite. Expected rejection cases:

- Not logged in, or wrong role
- Activity already started
- Activity full
- Duplicate active booking
- Overlapping active booking
- Capacity reduced below current active bookings
- Activity time change that creates an overlap for an already booked client

## Out of scope

Payment, email or other notifications, search, pagination, waitlist, activity deletion, client self-registration, and multi-day activities.

## Testing

Automated tests cover the principal business rules:

- Full activity is rejected
- Duplicate active booking is rejected
- Overlapping booking is rejected
- Adjacent slots are allowed
- Client cannot read or cancel another client's booking
- Staff booking on behalf of a client still follows the same rules
- Booking or cancellation after start is rejected
- Rebooking after cancellation is allowed

UI flows are verified manually for the demo.

## Seed and demo

Seed data includes:

- At least one staff account and two client accounts
- Several single-day activities, including one that can demonstrate remaining capacity
- At least one activity that has already started, so the start-time rule can be demonstrated
- README lists the synthetic demo accounts for both roles

## Submission artefacts

README includes setup and run instructions, architecture and stack rationale, assumptions, demo accounts, how to run tests, actual test results, AI usage, approximate time spent, known limitations, and recommended next steps.

Git history is retained. The prototype must run locally.

## Assumptions

- Assessment unspecified behaviour is resolved by the decisions in this spec.
- Timezone is fixed to `Asia/Hong_Kong`.
- Activity title is required even though the brief listed only date, times, and capacity.
- Logout is provided so the demo can switch accounts.
