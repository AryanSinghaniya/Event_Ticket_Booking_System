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
├── docker-compose.yml              # MongoDB 7 local container (port 27017)
├── README.md
├── docs/
│   └── test-report.txt             # Saved Jest coverage & Vitest run output
├── prompts/
│   └── session-transcript.jsonl    # Exported AI session history
├── backend/
│   ├── .env.example
│   ├── jest.config.js
│   ├── package.json
│   ├── src/
│   │   ├── app.ts                  # Express app, /health, routes, errorHandler
│   │   ├── server.ts               # MongoDB connection & HTTP server entry
│   │   ├── seed.ts                 # Seeds admin user + 10 sample events
│   │   ├── config/                 # db.ts (connection + tickets_test guard)
│   │   ├── routes/                 # auth, event, booking routes
│   │   ├── controllers/            # HTTP req/res handlers
│   │   ├── services/               # Business rules & atomic workflows
│   │   ├── repositories/           # Mongoose queries & atomic updates
│   │   ├── models/                 # User, Event, Booking schemas
│   │   ├── validators/             # Zod schemas (auth, event, booking)
│   │   ├── middleware/             # authenticate, requireAdmin, validate, errorHandler
│   │   ├── errors/                 # AppError hierarchy (400/401/403/404/409)
│   │   └── utils/                  # jwt, password (bcrypt), regex escaping
│   └── tests/
│       ├── health.test.ts          # /health smoke test
│       ├── setup.ts                # Real MongoDB (tickets_test) lifecycle
│       ├── helpers/                # auth.helper.ts (test users & JWTs)
│       ├── integration/            # 14 Supertest suites (auth, events, bookings, concurrency)
│       └── unit/                   # 5 unit suites (middleware, jwt, errorHandler, services)
└── frontend/
    ├── .env.example
    ├── package.json
    ├── vite.config.ts              # Proxies /api -> http://localhost:5000
    ├── vitest.config.ts
    ├── src/
    │   ├── App.tsx                 # Routes, AuthProvider, ThemeProvider, Toaster
    │   ├── api/                    # client.ts + auth, events, bookings API modules
    │   ├── context/                # AuthContext, ThemeContext
    │   ├── pages/                  # Events, Bookings, Admin, Login, Register, 403, 404
    │   ├── components/
    │   │   ├── Layout.tsx          # Glassy sticky navbar, footer, mobile drawer
    │   │   ├── ErrorBoundary.tsx
    │   │   ├── auth/               # ProtectedRoute, AdminRoute, AuthCardLayout, FormInput
    │   │   ├── events/             # EventCard, BookEventModal, sidebar & mobile filter sheet
    │   │   ├── bookings/           # BookingItem, CancelBookingModal
    │   │   ├── admin/              # EventFormModal, DeleteEventModal, AddSeatsModal
    │   │   └── ui/                 # Modal
    │   ├── hooks/                  # usePageTitle, useDebouncedValue
    │   ├── types/                  # Shared API TypeScript interfaces
    │   └── utils/                  # INR/date formatters, validation, search params, themes
    └── tests/                      # 4 Vitest + React Testing Library test files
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

- **Node.js & npm**: Node.js `v24.19.0` (verified locally; `package.json` does not set an `engines` field).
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

<details>
<summary>Expand API payload examples (register, login, create event, search, book, cancel)</summary>

**Register** (`POST /api/auth/register` -> `201 Created`)
```json
// Request
{ "name": "Aryan Singhaniya", "email": "aryan@example.com", "password": "password123" }

// Response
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

**Login** (`POST /api/auth/login` -> `200 OK`)
```json
// Request
{ "email": "aryan@example.com", "password": "password123" }

// Response
{
  "token": "<jwt-token>",
  "user": { "id": "675c1234abcd5678ef901234", "name": "Aryan Singhaniya", "email": "aryan@example.com", "role": "user", "createdAt": "2026-12-13T10:00:00.000Z", "updatedAt": "2026-12-13T10:00:00.000Z" }
}
```

**Create Event** (`POST /api/events`, Admin -> `201 Created`, `price` in integer paise)
```json
// Request
{
  "code": "CONC-ROCK-26",
  "name": "Midnight Rock Live",
  "venue": "Palace Grounds, Bengaluru",
  "category": "concert",
  "startsAt": "2026-12-20T14:00:00.000Z",
  "price": 249900,
  "seatsAvailable": 120
}

// Response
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

**Search Upcoming Events** (`GET /api/events/search?name=rock&venue=bengaluru&category=concert&minPrice=100000&maxPrice=300000` -> `200 OK`)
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

**Book Event** (`POST /api/events/:id/book` -> `201 Created`)
```json
// Request
{ "tickets": 2 }

// Response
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

**Cancel Booking** (`POST /api/bookings/:id/cancel`, empty body -> `200 OK`)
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

</details>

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

| Group | Suites | Scope |
| --- | --- | --- |
| Backend Smoke | `tests/health.test.ts` | `/health` liveness endpoint |
| Backend Integration — Auth & Guards | `auth.register`, `auth.login`, `auth.middleware`, `requireAdmin` | Registration, JWT login, `401` token checks, `403` admin checks |
| Backend Integration — Events | `events.create`, `events.list`, `events.search`, `events.update`, `events.delete`, `events.addSeats` | CRUD, upcoming sort, multi-filter search + regex escaping, `409` delete guard, seat additions |
| Backend Integration — Bookings | `bookings.book`, `bookings.concurrency`, `bookings.me`, `bookings.cancel` | Validation, price snapshots, parallel booking & cancellation atomicity (`Promise.all`), ownership |
| Backend Unit | `authenticate`, `jwt`, `errorHandler`, `event.service`, `booking.service` | Edge branches, Mongo `11000` / `500` mapping, seat rollback compensation |
| Frontend Unit / RTL | `EventCard`, `BookEventModal`, `LoginPage`, `BookingItem` | Disabled `Sold out`/`Started` states, ticket counter bounds, form validation, cancel button visibility |

### Coverage Report

Full test output is saved in [`docs/test-report.txt`](docs/test-report.txt). Backend suite: **20 passed, 20 total** (`116 passed, 116 total` tests). Frontend suite: **4 passed, 4 total** (`7 passed, 7 total` tests).

```text
------------------------|---------|----------|---------|---------|-------------------
File                    | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
------------------------|---------|----------|---------|---------|-------------------
All files               |   97.61 |    79.16 |   98.86 |    97.6 |                   
 src                    |     100 |      100 |     100 |     100 |                   
  app.ts                |     100 |      100 |     100 |     100 |                   
 src/config             |    91.3 |    42.85 |     100 |    90.9 |                   
  db.ts                 |    91.3 |    42.85 |     100 |    90.9 | 10,21             
 src/controllers        |    90.9 |        0 |     100 |    90.9 |                   
  auth.controller.ts    |     100 |      100 |     100 |     100 |                   
  booking.controller.ts |    82.6 |        0 |     100 |    82.6 | 13,34,40,51       
  event.controller.ts   |   93.75 |      100 |     100 |   93.75 | 32,46             
 src/errors             |     100 |        0 |     100 |     100 |                   
  AppError.ts           |     100 |        0 |     100 |     100 | 14-38             
 src/middleware         |     100 |    90.47 |     100 |     100 |                   
  authenticate.ts       |     100 |      100 |     100 |     100 |                   
  errorHandler.ts       |     100 |     90.9 |     100 |     100 | 35                
  requireAdmin.ts       |     100 |      100 |     100 |     100 |                   
  validate.ts           |     100 |       75 |     100 |     100 | 34                
 src/models             |    92.3 |      100 |       0 |    92.3 |                   
  Booking.ts            |      80 |      100 |       0 |      80 | 64                
  Event.ts              |     100 |      100 |     100 |     100 |                   
  User.ts               |     100 |      100 |     100 |     100 |                   
 src/repositories       |     100 |      100 |     100 |     100 |                   
  booking.repository.ts |     100 |      100 |     100 |     100 |                   
  event.repository.ts   |     100 |      100 |     100 |     100 |                   
  user.repository.ts    |     100 |      100 |     100 |     100 |                   
 src/routes             |     100 |      100 |     100 |     100 |                   
  auth.routes.ts        |     100 |      100 |     100 |     100 |                   
  booking.routes.ts     |     100 |      100 |     100 |     100 |                   
  event.routes.ts       |     100 |      100 |     100 |     100 |                   
 src/services           |     100 |      100 |     100 |     100 |                   
  auth.service.ts       |     100 |      100 |     100 |     100 |                   
  booking.service.ts    |     100 |      100 |     100 |     100 |                   
  event.service.ts      |     100 |      100 |     100 |     100 |                   
 src/utils              |   96.66 |     90.9 |     100 |   96.66 |                   
  jwt.ts                |   95.45 |     90.9 |     100 |   95.45 | 22                
  password.ts           |     100 |      100 |     100 |     100 |                   
  regex.ts              |     100 |      100 |     100 |     100 |                   
 src/validators         |   71.42 |        0 |      25 |   71.42 |                   
  auth.validator.ts     |     100 |      100 |     100 |     100 |                   
  booking.validator.ts  |     100 |      100 |     100 |     100 |                   
  event.validator.ts  |    62.5 |        0 |      25 |    62.5 | 7-8,15-16,68-74                     
------------------------|---------|----------|---------|---------|-------------------
```

---

## Screenshots

`TODO: Add screenshots under docs/screenshots/ and embed them here using relative paths (for example, events-desktop.png, book-modal.png, bookings-page.png, admin-console.png, events-mobile.png).`

---

## Known Limitations and Future Work

- **Single-category backend query parameter**: `GET /api/events/search` (`searchEventsQuerySchema` in `backend/src/validators/event.validator.ts`) accepts a single `category` value. When multiple categories are checked in the frontend sidebar (`frontend/src/utils/eventSearchParams.ts`), the frontend omits `category` from the API request and filters categories client-side.
- **Admin console lists upcoming events only**: `AdminPage.tsx` loads events via `eventsApi.listUpcoming()` (`GET /api/events`), so past events are not displayed or editable in the admin UI.
- **Client-side sorting and availability filtering**: `Hide sold out` and sort options (`Date soonest`, `Price low to high`, `Price high to low`) are evaluated client-side on the returned search results rather than by backend query parameters.
- **No pagination**: Event listing, event search, and `/api/bookings/me` return full unpaginated arrays.
- **No payment gateway or email notifications**: Bookings are confirmed immediately without payment processing, and no confirmation/cancellation emails or ticket PDFs are generated.

---

## My AI Usage

## My AI Usage

### Tools used
- **Antigravity (Gemini)**: my in-IDE coding agent. It wrote most of the backend tests and code, the frontend, and a first draft of the README.
- **Claude (claude.ai)**: used outside the IDE for planning, designing the phase-by-phase prompts, reviewing the reports the agent produced, giving feedback on UI screenshots, and reviewing the README.

Both chat histories are in `prompts/`, unedited. Credentials and local paths were redacted.

### How I used them
- **Planning (Claude):** I compared stacks and chose MongoDB/Express/React/Node with TypeScript. Claude suggested using atomic `findOneAndUpdate` with `$inc` instead of multi-document transactions, because transactions need a replica set and my local MongoDB is standalone. I also used Claude to break the assignment into small Red-Green-Refactor prompts.
- **Backend (Antigravity):** I gave the agent one phase at a time. For RED it wrote only failing Jest + Supertest tests, and I ran them to confirm they failed. For GREEN it wrote the minimum code, and for REFACTOR it cleaned up (password utils, error classes, atomic booking and cancellation, search filter builder). I fixed the architecture rules in a standing first prompt: routes, controllers, services, repositories, Zod validation, one error format, integer paise for money.
- **Frontend (Antigravity):** it scaffolded the React + Tailwind app, API client, auth and admin route guards, booking modal, My Bookings and the admin console. I tested it in the browser and sent screenshots to Claude for feedback. That led to changes such as moving the filters into a left sidebar, widening the layout, showing "Free" for Rs 0 events, and fixing the duplicated "Admin Admin" label.
- **Coverage and docs:** the agent helped find uncovered branches (error handler, JWT, booking compensation path) and wrote tests for them. Branch coverage went from about 60% to about 79%. The agent drafted the README from the code, and I checked the facts.

### Where I caught problems or AI got things wrong
- **Bundled GREEN step:** after several RED test suites (list, search, update, delete, add-seats, booking), one GREEN prompt implemented all six endpoints at once. This made some commits coarser than a strict Red-Green-Refactor history should be.
- **Concurrency test passed immediately:** the parallel-booking test was green as soon as I wrote it, because the earlier GREEN step already used an atomic conditional update. So the later "REFACTOR" for concurrency was mostly cleanup, not a real red-to-green change.
- **Unfilled prompt template:** I once sent a prompt that still contained the placeholders `<endpoint>` and `<cases above>`. The agent correctly asked for details and built nothing, so the cancel feature was missing until I re-sent proper RED and GREEN prompts.
- **Search was incomplete at first:** the first search implementation supported only the `name` filter. I then added venue, category, date range and price range in separate cycles.
- **Commit messages:** the agent kept suggesting large, bundled commit messages. I wrote smaller ones myself.

### What I did myself
- Chose the stack and the design decisions (integer paise, price snapshot on bookings, delete blocked when bookings exist, real MongoDB for tests, admin created only by seed).
- Ran every test suite, build and lint myself, reviewed the diffs, and made all the git commits manually. The agent was told never to run git.
- Tested the app manually in the browser on desktop and mobile widths and in light and dark themes.
- Took the screenshots and wrote the final README checks.

### Reflection
AI saved the most time on repetitive validation tests, test setup, and Tailwind layouts. It was weakest when I gave it a large or vague prompt: it then did too much in one step, which hurt the commit history and the TDD story. Small, phase-scoped prompts and running the tests myself worked much better. Next time I would write the tests for each endpoint in separate cycles from the start and keep one commit per phase. I also learned why atomic updates and a price snapshot matter for a booking system, and I can explain those choices in the code.


---

## Submission Checklist

- [x] [`prompts/`](prompts/session-transcript.jsonl) folder containing the exported AI chat history (credentials and local paths redacted)
- [ ] Commit messages include the `Co-authored-by:` trailer where AI was used
- [ ] `docs/screenshots/` populated and embedded in the Screenshots section above
- [x] [`docs/test-report.txt`](docs/test-report.txt) generated from `npm.cmd run test:coverage` and `npm.cmd test`, with the coverage table included above
- [x] Root `README.md` completed with local setup, API reference, business rules, design decisions, and `My AI Usage`
