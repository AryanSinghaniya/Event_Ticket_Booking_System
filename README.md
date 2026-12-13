# TicketNest — Event Ticket Booking System

TicketNest is a full-stack Event Ticket Booking System built for event attendees and event administrators. Attendees can register, sign in, browse and search upcoming events, book tickets with real-time seat reservation, and view or cancel their confirmed bookings, while administrators manage event listings and seat inventory through role-protected endpoints and an admin console.

---

## Features

### User Features
- Register a user account and sign in with JWT-based authentication.
- Browse upcoming events sorted chronologically, with responsive cards, local date/time formatting, INR (`₹`) / `Free` pricing display, and seat availability indicators.
- Filter upcoming events by name, venue, category (`concert`, `conference`, `sports`, `theatre`), date range presets (`Today`, `This weekend`, `This week`) or custom dates, price presets/range in rupees, and a client-side `Hide sold out` toggle, with 400 ms input debounce and URL query string synchronization.
- Sort results client-side by `Date soonest`, `Price low to high`, or `Price high to low`.
- Book one or more tickets for upcoming events with atomic seat deduction and live total calculation.
- View personal booking history (`All`, `Confirmed`, `Cancelled`) and cancel confirmed bookings before an event starts to release seats back to inventory.
- Switch between persisted light and dark themes and use responsive mobile/tablet navigation and filter bottom sheets.

### Admin Features
- Access a role-guarded Admin Console (`/admin`) hidden from standard users.
- Create new events with unique codes, categories, start timestamps, rupee pricing (stored as paise), and initial seat counts.
- Edit existing upcoming event details, including price and venue updates, without mutating historical booking price snapshots.
- Add additional seats to existing events via `POST /api/events/:id/add-seats`.
- Delete events that have no associated bookings (deletions are blocked with `409 CONFLICT` / `EVENT_HAS_BOOKINGS` when bookings exist).

---

## Tech Stack

| Layer | Technology | Why |
| --- | --- | --- |
| Backend Runtime & API | Node.js, Express (`^4.21.2`), TypeScript (`^5.7.3`) | Typed REST API with structured middleware and error handling |
| Database & ODM | MongoDB (`mongo:7`), Mongoose (`^8.9.5`) | Document persistence, unique indexes, and atomic `findOneAndUpdate` `$inc` updates |
| Request Validation | Zod (`^4.6.7`) | Strict runtime schema parsing, type inference, and stripping unknown body fields |
| Authentication & Security | `jsonwebtoken` (`^9.0.3`), `bcrypt` (`^6.0.0`), `cors` (`^2.8.5`) | Stateless Bearer JWT auth and salted password hashing (10 rounds) |
| Backend Testing | Jest (`^29.7.0`), `ts-jest` (`^29.2.5`), Supertest (`^7.0.0`) | Unit tests and HTTP integration tests against a real MongoDB test database |
| Frontend UI & Routing | React (`^19.3.1`), TypeScript (`~7.0.2`), Vite (`^8.4.0`), React Router (`^7.18.7`) | Fast SPA development, typed API client, and protected/admin client routing |
| Styling & Feedback | Tailwind CSS (`^4.3.5`), `@tailwindcss/vite`, `lucide-react` (`^1.91.0`), `sonner` (`^2.0.8`) | Utility-first light/dark design system, icons, and toast notifications |
| Frontend Linting & Testing | `oxlint` (`^1.94.0`), Vitest (`^5.1.2`), React Testing Library (`^16.3.3`) | Fast static linting and component unit/interaction testing |

---

## Architecture

### Backend Layering

```text
Request -> Routes -> Middleware (auth / validation) -> Controllers -> Services -> Repositories -> Mongoose Models (MongoDB)
                                                                                                       |
Error   <- errorHandler <------------------------------------------------------------------------------+
```

- **Routes** (`backend/src/routes/`): Map HTTP methods and paths to middleware (`authenticate`, `requireAdmin`, `validateBody`, `validateQuery`, `validateObjectId`) and controller handlers.
- **Controllers** (`backend/src/controllers/`): Extract validated inputs (`req.body`, `req.query`, `req.params`, `req.user`), call services, and serialize HTTP status codes and JSON payloads.
- **Services** (`backend/src/services/`): Enforce business rules, map domain conflicts (`AppError` subclasses), perform atomic reservations/cancellations, and run compensation rollbacks.
- **Repositories** (`backend/src/repositories/`): Encapsulate Mongoose queries, population, and atomic database mutations.

### Folder Structure

```text
ticket_booking/
├── .gitignore
├── docker-compose.yml
├── README.md
├── backend/
│   ├── .env.example
│   ├── jest.config.js
│   ├── package.json
│   ├── tsconfig.build.json
│   ├── tsconfig.json
│   ├── src/
│   │   ├── app.ts
│   │   ├── seed.ts
│   │   ├── server.ts
│   │   ├── config/
│   │   │   └── db.ts
│   │   ├── controllers/
│   │   │   ├── auth.controller.ts
│   │   │   ├── booking.controller.ts
│   │   │   └── event.controller.ts
│   │   ├── errors/
│   │   │   └── AppError.ts
│   │   ├── middleware/
│   │   │   ├── authenticate.ts
│   │   │   ├── errorHandler.ts
│   │   │   ├── requireAdmin.ts
│   │   │   └── validate.ts
│   │   ├── models/
│   │   │   ├── Booking.ts
│   │   │   ├── Event.ts
│   │   │   └── User.ts
│   │   ├── repositories/
│   │   │   ├── booking.repository.ts
│   │   │   ├── event.repository.ts
│   │   │   └── user.repository.ts
│   │   ├── routes/
│   │   │   ├── auth.routes.ts
│   │   │   ├── booking.routes.ts
│   │   │   └── event.routes.ts
│   │   ├── services/
│   │   │   ├── auth.service.ts
│   │   │   ├── booking.service.ts
│   │   │   └── event.service.ts
│   │   ├── utils/
│   │   │   ├── jwt.ts
│   │   │   ├── password.ts
│   │   │   └── regex.ts
│   │   └── validators/
│   │       ├── auth.validator.ts
│   │       ├── booking.validator.ts
│   │       └── event.validator.ts
│   └── tests/
│       ├── health.test.ts
│       ├── setup.ts
│       ├── helpers/
│       │   └── auth.helper.ts
│       ├── integration/
│       │   ├── auth.login.test.ts
│       │   ├── auth.middleware.test.ts
│       │   ├── auth.register.test.ts
│       │   ├── bookings.book.test.ts
│       │   ├── bookings.cancel.test.ts
│       │   ├── bookings.concurrency.test.ts
│       │   ├── bookings.me.test.ts
│       │   ├── events.addSeats.test.ts
│       │   ├── events.create.test.ts
│       │   ├── events.delete.test.ts
│       │   ├── events.list.test.ts
│       │   ├── events.search.test.ts
│       │   ├── events.update.test.ts
│       │   └── requireAdmin.test.ts
│       └── unit/
│           ├── authenticate.test.ts
│           ├── booking.service.test.ts
│           ├── errorHandler.test.ts
│           ├── event.service.test.ts
│           └── jwt.test.ts
└── frontend/
    ├── .env.example
    ├── .gitignore
    ├── .oxlintrc.json
    ├── index.html
    ├── package.json
    ├── tsconfig.app.json
    ├── tsconfig.json
    ├── tsconfig.node.json
    ├── vite.config.ts
    ├── vitest.config.ts
    ├── public/
    │   └── favicon.svg
    ├── src/
    │   ├── App.tsx
    │   ├── index.css
    │   ├── main.tsx
    │   ├── api/
    │   │   ├── auth.api.ts
    │   │   ├── bookings.api.ts
    │   │   ├── client.ts
    │   │   └── events.api.ts
    │   ├── components/
    │   │   ├── ErrorBoundary.tsx
    │   │   ├── Layout.tsx
    │   │   ├── StatusPage.tsx
    │   │   ├── admin/
    │   │   │   ├── AddSeatsModal.tsx
    │   │   │   ├── DeleteEventModal.tsx
    │   │   │   └── EventFormModal.tsx
    │   │   ├── auth/
    │   │   │   ├── AdminRoute.tsx
    │   │   │   ├── AuthCardLayout.tsx
    │   │   │   ├── FormInput.tsx
    │   │   │   └── ProtectedRoute.tsx
    │   │   ├── bookings/
    │   │   │   ├── BookingItem.tsx
    │   │   │   └── CancelBookingModal.tsx
    │   │   ├── events/
    │   │   │   ├── BookEventModal.tsx
    │   │   │   ├── EventCard.tsx
    │   │   │   ├── EventCardSkeleton.tsx
    │   │   │   ├── EventFilterSidebarContent.tsx
    │   │   │   ├── EventsToolbar.tsx
    │   │   │   └── MobileFilterSheet.tsx
    │   │   └── ui/
    │   │       └── Modal.tsx
    │   ├── context/
    │   │   ├── AuthContext.tsx
    │   │   ├── ThemeContext.tsx
    │   │   ├── useAuth.ts
    │   │   └── useTheme.ts
    │   ├── hooks/
    │   │   ├── useDebouncedValue.ts
    │   │   └── usePageTitle.ts
    │   ├── pages/
    │   │   ├── AdminPage.tsx
    │   │   ├── BookingsPage.tsx
    │   │   ├── EventsPage.tsx
    │   │   ├── ForbiddenPage.tsx
    │   │   ├── LoginPage.tsx
    │   │   ├── NotFoundPage.tsx
    │   │   └── RegisterPage.tsx
    │   ├── types/
    │   │   └── api.ts
    │   └── utils/
    │       ├── authStorage.ts
    │       ├── authValidation.ts
    │       ├── categoryTheme.ts
    │       ├── eventSearchParams.ts
    │       ├── eventValidation.ts
    │       ├── format.ts
    │       └── styles.ts
    └── tests/
        ├── BookEventModal.test.tsx
        ├── BookingItem.test.tsx
        ├── EventCard.test.tsx
        ├── LoginPage.test.tsx
        └── setup.ts
```

### Error Response Format

All API errors are normalized by `backend/src/middleware/errorHandler.ts` into:

```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable explanation"
  }
}
```

- `ZodError` validation failures return `400` with code `VALIDATION_ERROR`.
- `AppError` subclasses (`ValidationError`, `UnauthorizedError`, `ForbiddenError`, `NotFoundError`, `ConflictError`) return their configured HTTP status and domain error code (such as `INVALID_ID`, `INVALID_CREDENTIALS`, `INVALID_TOKEN`, `DUPLICATE_EVENT_CODE`, `EMAIL_ALREADY_EXISTS`, `EVENT_NOT_FOUND`, `EVENT_ALREADY_STARTED`, `INSUFFICIENT_SEATS`, `EVENT_HAS_BOOKINGS`, `BOOKING_NOT_FOUND`, `BOOKING_ALREADY_CANCELLED`).
- MongoDB duplicate key errors (`code === 11000`) are mapped to `409` (`DUPLICATE_EVENT_CODE` for `code`, `EMAIL_ALREADY_EXISTS` for `email`, or `CONFLICT`).
- Unexpected errors return `500` with `{ "error": { "code": "INTERNAL_ERROR", "message": "Internal server error" } }` without leaking stack traces or internal details.

---

## Prerequisites

- **Node.js & npm**: TODO: Specify the minimum supported Node.js version in `backend/package.json` and `frontend/package.json` (`engines` field is not currently set; `@types/node` is `^22.10.5` in `backend/package.json`).
- **MongoDB**: Either Docker with Docker Compose (`docker-compose.yml` uses `mongo:7` on port `27017`), a local MongoDB server, or a MongoDB Atlas cluster URI.

> Note for Windows PowerShell users: if `npm` fails with a script execution policy error (`npm.ps1 cannot be loaded`), run commands with `npm.cmd` instead.

---

## Setup and Run Locally

### 1. Start MongoDB (Docker Compose)

From the repository root (`ticket_booking/`):

```powershell
docker compose up -d
```

Alternatively, ensure a local MongoDB instance or MongoDB Atlas URI is available and configured in `backend/.env`.

### 2. Backend Setup, Seed, and Dev Server

From the repository root:

```powershell
Set-Location backend
npm.cmd install
Copy-Item .env.example .env
```

Edit `backend/.env` if needed (default values from `backend/.env.example`):

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/tickets_dev
MONGODB_URI_TEST=mongodb://127.0.0.1:27017/tickets_test
JWT_SECRET=change-me-in-production
JWT_EXPIRES_IN=1d
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=change-me-admin-password
```

Seed the database (creates the admin user from `ADMIN_EMAIL` / `ADMIN_PASSWORD` and 10 sample upcoming events across all 4 categories, including a 2-seat event `CONC-VIP-26` and a free event `CONF-OSS-26`):

```powershell
npm.cmd run seed
```

Start the backend dev server (runs on `http://localhost:5000` by default):

```powershell
npm.cmd run dev
```

#### Seeded Admin & Registration Behavior
- **Seeded Admin Login (from `backend/.env.example`)**:
  - Email: `admin@example.com`
  - Password: `change-me-admin-password` (or whatever `ADMIN_EMAIL` and `ADMIN_PASSWORD` you set in `backend/.env` before running `npm.cmd run seed`)
- **Public Registration**: Registering via `POST /api/auth/register` or `/register` always creates a normal user (`role: "user"`). Client-supplied roles are stripped by Zod validation and overwritten in `authService.register`.

### 3. Frontend Setup and Dev Server

In a second terminal from the repository root:

```powershell
Set-Location frontend
npm.cmd install
Copy-Item .env.example .env
npm.cmd run dev
```

- `frontend/vite.config.ts` proxies requests starting with `/api` to `http://localhost:5000` (`changeOrigin: true`).
- `frontend/.env.example` sets `VITE_API_BASE_URL=/api`.

---

## API Reference

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/health` | Public | Liveness probe returning `{ "status": "ok" }` |
| `POST` | `/api/auth/register` | Public | Register a standard user (`role: "user"`) |
| `POST` | `/api/auth/login` | Public | Authenticate user and receive JWT + user object |
| `GET` | `/api/events` | Bearer JWT | List upcoming events (`startsAt > now`) sorted by `startsAt` ascending |
| `GET` | `/api/events/search` | Bearer JWT | Search upcoming events by `name`, `venue`, `category`, `from`, `to`, `minPrice`, `maxPrice` |
| `POST` | `/api/events` | Admin JWT | Create a new event |
| `PUT` | `/api/events/:id` | Admin JWT | Update an existing event |
| `DELETE` | `/api/events/:id` | Admin JWT | Delete an event if it has no bookings |
| `POST` | `/api/events/:id/add-seats` | Admin JWT | Increase `seatsAvailable` by a positive integer `seats` |
| `POST` | `/api/events/:id/book` | Bearer JWT | Book `tickets` for an upcoming event |
| `GET` | `/api/bookings/me` | Bearer JWT | List authenticated user's bookings newest-first with populated event summary |
| `POST` | `/api/bookings/:id/cancel` | Bearer JWT (owner) | Cancel a confirmed booking for an unstarted event and restore seats |

### Request & Response Examples

#### Register (`POST /api/auth/register`)
Request:
```json
{
  "name": "Aryan Singhaniya",
  "email": "aryan@example.com",
  "password": "password123"
}
```
Response (`201 Created`):
```json
{
  "user": {
    "id": "675c1234abcd5678ef901234",
    "name": "Aryan Singhaniya",
    "email": "aryan@example.com",
    "role": "user",
    "createdAt": "2026-12-13T10:00:00.000Z",
    "updatedAt": "2026-12-13T10:00:00.000Z"
  }
}
```

#### Login (`POST /api/auth/login`)
Request:
```json
{
  "email": "aryan@example.com",
  "password": "password123"
}
```
Response (`200 OK`):
```json
{
  "token": "<jwt-token>",
  "user": {
    "id": "675c1234abcd5678ef901234",
    "name": "Aryan Singhaniya",
    "email": "aryan@example.com",
    "role": "user",
    "createdAt": "2026-12-13T10:00:00.000Z",
    "updatedAt": "2026-12-13T10:00:00.000Z"
  }
}
```

#### Create Event (`POST /api/events`, Admin)
Request (`price` is integer paise; `startsAt` is an ISO date string):
```json
{
  "code": "CONC-ROCK-26",
  "name": "Midnight Rock Live",
  "venue": "Palace Grounds, Bengaluru",
  "category": "concert",
  "startsAt": "2026-12-20T14:00:00.000Z",
  "price": 249900,
  "seatsAvailable": 120
}
```
Response (`201 Created`):
```json
{
  "event": {
    "id": "675c1234abcd5678ef905678",
    "code": "CONC-ROCK-26",
    "name": "Midnight Rock Live",
    "venue": "Palace Grounds, Bengaluru",
    "category": "concert",
    "startsAt": "2026-12-20T14:00:00.000Z",
    "price": 249900,
    "seatsAvailable": 120,
    "createdAt": "2026-12-13T10:05:00.000Z",
    "updatedAt": "2026-12-13T10:05:00.000Z"
  }
}
```

#### Search Upcoming Events (`GET /api/events/search`)
Request:
```text
GET /api/events/search?name=rock&venue=bengaluru&category=concert&minPrice=100000&maxPrice=300000
Authorization: Bearer <jwt-token>
```
Response (`200 OK`):
```json
{
  "events": [
    {
      "id": "675c1234abcd5678ef905678",
      "code": "CONC-ROCK-26",
      "name": "Midnight Rock Live",
      "venue": "Palace Grounds, Bengaluru",
      "category": "concert",
      "startsAt": "2026-12-20T14:00:00.000Z",
      "price": 249900,
      "seatsAvailable": 120,
      "createdAt": "2026-12-13T10:05:00.000Z",
      "updatedAt": "2026-12-13T10:05:00.000Z"
    }
  ]
}
```

#### Book Event (`POST /api/events/:id/book`)
Request:
```json
{
  "tickets": 2
}
```
Response (`201 Created`):
```json
{
  "booking": {
    "id": "675c1234abcd5678ef909999",
    "user": "675c1234abcd5678ef901234",
    "event": "675c1234abcd5678ef905678",
    "tickets": 2,
    "unitPrice": 249900,
    "totalPrice": 499800,
    "status": "confirmed",
    "bookedAt": "2026-12-13T10:10:00.000Z"
  }
}
```

#### Cancel Booking (`POST /api/bookings/:id/cancel`)
Request (`POST /api/bookings/675c1234abcd5678ef909999/cancel` with empty body and Bearer token).

Response (`200 OK`):
```json
{
  "booking": {
    "id": "675c1234abcd5678ef909999",
    "user": "675c1234abcd5678ef901234",
    "event": "675c1234abcd5678ef905678",
    "tickets": 2,
    "unitPrice": 249900,
    "totalPrice": 499800,
    "status": "cancelled",
    "bookedAt": "2026-12-13T10:10:00.000Z",
    "cancelledAt": "2026-12-13T10:15:00.000Z"
  }
}
```

---

## Business Rules and Enforcement

- **Unique Event Code**:
  - `backend/src/models/Event.ts`: `code` has `unique: true`, `uppercase: true`, `trim: true`.
  - `backend/src/validators/event.validator.ts`: `createEventSchema` / `updateEventSchema` trim and uppercase `code`.
  - `backend/src/services/event.service.ts`: `createEvent` checks `eventRepository.findByCode(code)` and `updateEvent` checks `eventRepository.findByCodeExcludingId(code, id)`, throwing `ConflictError` (`409 DUPLICATE_EVENT_CODE`) while allowing an event to keep its own code on update.
  - `backend/src/middleware/errorHandler.ts`: maps MongoDB duplicate key errors (`code: 11000` on `code`) to `409 DUPLICATE_EVENT_CODE`.
- **Ticket Count Validation**:
  - `backend/src/validators/booking.validator.ts`: `bookEventSchema` requires `tickets` to be an integer `>= 1`.
  - `backend/src/models/Booking.ts`: schema enforces `min: 1` and `Number.isInteger`.
  - `backend/src/repositories/event.repository.ts`: `reserveSeats` requires `seatsAvailable: { $gte: tickets }`. If unavailable, `booking.service.ts` (`throwReservationFailure`) throws `409 INSUFFICIENT_SEATS`.
- **No Past Events**:
  - `backend/src/repositories/event.repository.ts`: `findUpcoming` and `buildEventSearchFilter` always enforce `startsAt: { $gt: now }`, so past events are never listed or returned in search even when a date range covers them.
  - `backend/src/repositories/event.repository.ts`: `reserveSeats` filters `startsAt: { $gt: now }`; `booking.service.ts` rejects booking past events with `409 EVENT_ALREADY_STARTED`.
  - `backend/src/services/booking.service.ts`: `cancelBooking` checks `event.startsAt <= new Date()` and throws `409 EVENT_ALREADY_STARTED`.
- **Booking Record with Price Snapshot**:
  - `backend/src/services/booking.service.ts`: `bookEvent` sets `unitPrice = reservedEvent.price` and `totalPrice = unitPrice * tickets` at booking time, with `status: 'confirmed'` and `bookedAt`, storing them on `Booking` (`backend/src/models/Booking.ts`) so later price changes by an admin never alter existing bookings.
- **Cancellation Rules**:
  - `backend/src/services/booking.service.ts`: `cancelBooking` loads the booking first (`404 BOOKING_NOT_FOUND`), checks ownership (`existing.user.toString() !== userId` -> `403 FORBIDDEN`), rejects already-cancelled bookings (`409 BOOKING_ALREADY_CANCELLED`), blocks cancellation after event start (`409 EVENT_ALREADY_STARTED`), atomically sets `status: 'cancelled'` and `cancelledAt` via `bookingRepository.cancelIfConfirmed` only when `status === 'confirmed'`, and only then increments `seatsAvailable` via `eventRepository.incrementSeats`.

---

## Design Decisions

- **Integer Paise for Money**: All monetary fields (`Event.price`, `Booking.unitPrice`, `Booking.totalPrice`) are stored as non-negative integer paise to avoid floating-point rounding errors. The frontend (`frontend/src/utils/format.ts`, `EventFormModal.tsx`, `eventSearchParams.ts`) converts between rupee inputs and paise and formats display values using `Intl.NumberFormat('en-IN')`.
- **`unitPrice` Snapshot on Bookings**: Persisting `unitPrice` and `totalPrice` directly on each `Booking` document guarantees historical financial accuracy when admins update event prices later.
- **Atomic `findOneAndUpdate` with `$inc` Instead of Transactions**: Seat reservation (`eventRepository.reserveSeats`) and booking cancellation (`bookingRepository.cancelIfConfirmed`) use single-document atomic conditional updates (`findOneAndUpdate` with `$gte` / `status: 'confirmed'` predicates and `$inc`). This prevents race conditions and overselling on standalone MongoDB instances (such as the `mongo:7` container in `docker-compose.yml`) without requiring a MongoDB replica set for multi-document transactions.
- **Compensation Rollback on Booking Failure**: In `bookingService.bookEvent`, if `eventRepository.reserveSeats` succeeds but `bookingRepository.create` fails, the `catch` block calls `eventRepository.incrementSeats(eventId, tickets)` to restore the reserved seats before rethrowing.
- **Event Delete Blocked with `409` When Bookings Exist**: `eventService.deleteEvent` queries `bookingRepository.existsForEvent(id)` and throws `ConflictError` (`409 EVENT_HAS_BOOKINGS`) instead of deleting events referenced by historical bookings or cascading deletions.
- **Real MongoDB for Tests (`tickets_test`)**: Integration tests connect to a real MongoDB instance rather than an in-memory mock (`backend/tests/setup.ts`), verifying real Mongoose indexes, duplicate-key errors (`11000`), and atomic updates. `getTestMongoUri()` in `backend/src/config/db.ts` explicitly verifies the target database name is `tickets_test` so tests never wipe development data.
- **Admin Created Only by Seed**: Public signup cannot grant admin privileges; admin accounts are provisioned exclusively via `backend/src/seed.ts` from environment variables.

---

## Testing

### Running Tests and Coverage

From `backend/`:

```powershell
npm.cmd test
npm.cmd run test:coverage
```

From `frontend/`:

```powershell
npm.cmd test
npm.cmd run lint
npm.cmd run build
```

### TDD Approach

Backend development followed Red-Green-Refactor cycles with tests written before implementation (RED test suites verified failing first, followed by GREEN minimum implementations and REFACTOR passes for query filtering, atomic seat reservation, and atomic booking cancellation).

### Test Suites Summary

| Area | Suite File | Scope |
| --- | --- | --- |
| Backend Smoke | `backend/tests/health.test.ts` | `/health` liveness endpoint |
| Backend Integration — Auth | `backend/tests/integration/auth.register.test.ts` | User registration, validation, duplicate email, role assignment |
| Backend Integration — Auth | `backend/tests/integration/auth.login.test.ts` | Login credentials, JWT issuance, validation |
| Backend Integration — Middleware | `backend/tests/integration/auth.middleware.test.ts` | Bearer token verification (`401` handling) |
| Backend Integration — Middleware | `backend/tests/integration/requireAdmin.test.ts` | Admin-only role guard (`403` handling) |
| Backend Integration — Events | `backend/tests/integration/events.create.test.ts` | Event creation, validation, duplicate code (`409`) |
| Backend Integration — Events | `backend/tests/integration/events.list.test.ts` | Upcoming-only listing and ascending `startsAt` sort |
| Backend Integration — Events | `backend/tests/integration/events.search.test.ts` | Search by name, venue, category, date range, price range, regex escaping |
| Backend Integration — Events | `backend/tests/integration/events.update.test.ts` | Admin updates, ID validation, own-code retention vs conflicts |
| Backend Integration — Events | `backend/tests/integration/events.delete.test.ts` | Admin delete (`204`) and `409` block when bookings exist |
| Backend Integration — Events | `backend/tests/integration/events.addSeats.test.ts` | Admin seat increment and invalid payload checks |
| Backend Integration — Bookings | `backend/tests/integration/bookings.book.test.ts` | Booking validation, past/insufficient seat rejection, price snapshot |
| Backend Integration — Bookings | `backend/tests/integration/bookings.concurrency.test.ts` | Parallel booking race protection (`Promise.all`) |
| Backend Integration — Bookings | `backend/tests/integration/bookings.me.test.ts` | Current user's bookings with populated event summary |
| Backend Integration — Bookings | `backend/tests/integration/bookings.cancel.test.ts` | Cancellation flow, ownership, past-event/already-cancelled guards, parallel cancels |
| Backend Unit | `backend/tests/unit/authenticate.test.ts` | `authenticate` middleware edge branches |
| Backend Unit | `backend/tests/unit/jwt.test.ts` | JWT signing/verification, missing secret, malformed payloads |
| Backend Unit | `backend/tests/unit/errorHandler.test.ts` | Zod, Mongo `11000`, `AppError`, and `500 INTERNAL_ERROR` mapping |
| Backend Unit | `backend/tests/unit/event.service.test.ts` | `eventService` edge paths |
| Backend Unit | `backend/tests/unit/booking.service.test.ts` | Seat compensation rollback on booking creation failure |
| Frontend Unit / RTL | `frontend/tests/EventCard.test.tsx` | Disabled `Sold out` / `Started` states and enabled booking CTA |
| Frontend Unit / RTL | `frontend/tests/BookEventModal.test.tsx` | Ticket counter bounds (`1` to `seatsAvailable`) and live total |
| Frontend Unit / RTL | `frontend/tests/LoginPage.test.tsx` | Inline form validation without calling API on invalid input |
| Frontend Unit / RTL | `frontend/tests/BookingItem.test.tsx` | Cancel button visibility for confirmed vs cancelled bookings |

### Coverage Report

`TODO: docs/test-report.txt is missing — run npm.cmd run test:coverage in backend/, save the report to docs/test-report.txt, and paste the Jest coverage table below.`

```text
TODO: Paste coverage table from docs/test-report.txt here.
```

---

## Screenshots

`TODO: docs/screenshots/ does not exist yet — capture screenshots of the application, save them in docs/screenshots/, and embed them here with relative paths.`

---

## Known Limitations and Future Work

- **Single-category backend query parameter**: `GET /api/events/search` (`searchEventsQuerySchema` in `backend/src/validators/event.validator.ts`) accepts a single `category` value. When multiple categories are checked in the frontend sidebar (`frontend/src/utils/eventSearchParams.ts`), the frontend omits `category` from the API request and filters categories client-side.
- **Admin console lists upcoming events only**: `AdminPage.tsx` loads events via `eventsApi.listUpcoming()` (`GET /api/events`), so past events are not displayed or editable in the admin UI.
- **Client-side sorting and availability filtering**: `Hide sold out` and sort options (`Date soonest`, `Price low to high`, `Price high to low`) are evaluated client-side on the returned search results rather than by backend query parameters.
- **No pagination**: Event listing, event search, and `/api/bookings/me` return full unpaginated arrays.
- **No payment gateway or email notifications**: Bookings are confirmed immediately without payment processing, and no confirmation/cancellation emails or ticket PDFs are generated.

---

## My AI Usage

<!-- TODO: I will write this section in my own words -->

---

## Submission Checklist

- [ ] `TODO:` `prompts/` folder containing exported AI chat transcripts
- [ ] `TODO:` Commit history includes required co-author trailers
- [ ] `TODO:` `docs/screenshots/` populated and linked in this `README.md`
- [ ] `TODO:` `docs/test-report.txt` generated from `npm.cmd run test:coverage` and coverage table pasted above
- [x] Root `README.md` created
