# TicketNest — Event Ticket Booking System

TicketNest is a full-stack Event Ticket Booking System built for the Incubyte TDD Kata. Attendees can register, sign in, browse and search upcoming events, book tickets with atomic seat reservation, and view or cancel their bookings. Administrators manage events and seat inventory through role-protected endpoints and an Admin Console.

Stack: Node.js, Express, TypeScript, MongoDB (Mongoose), React, Vite, Tailwind CSS.

---

## Live Demo

- **Frontend (Vercel):** [event-ticket-booking-system-theta-snowy.vercel.app](https://event-ticket-booking-system-theta-snowy.vercel.app)
- **Backend Health (Render):** [event-ticket-booking-system-stbn.onrender.com/health](https://event-ticket-booking-system-stbn.onrender.com/health)

### Live Demo Credentials

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@example.com` | `AdminPassword123!` |

This is a demo account on a database that holds only sample data, and the password is not used anywhere else. The backend runs on Render's free plan, so the first request may take up to a minute to respond. Normal users can register through the Register page.

---

## Table of Contents

- [Live Demo](#live-demo)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Prerequisites](#prerequisites)
- [Setup and Run Locally](#setup-and-run-locally)
- [API Reference](#api-reference)
- [Business Rules and Enforcement](#business-rules-and-enforcement)
- [Design Decisions](#design-decisions)
- [Testing](#testing)
- [Screenshots](#screenshots)
- [Known Limitations and Future Work](#known-limitations-and-future-work)
- [My AI Usage](#my-ai-usage)
- [Submission Checklist](#submission-checklist)

---

## Features

### User Features

- Register and sign in with JWT-based authentication.
- Browse upcoming events sorted by start time, with responsive cards, local date/time, INR pricing (Free for Rs 0 events) and seat availability indicators.
- Search and filter by name, venue, category (concert, conference, sports, theatre), date range (presets or custom dates) and price range, plus a client-side Hide sold out toggle. Text inputs are debounced (400 ms) and filters are synced to the URL query string.
- Sort results client-side by Date soonest, Price low to high or Price high to low.
- Book tickets through a modal with a ticket counter and live total. The Book button is disabled with the label Sold out or Started when applicable.
- View booking history (All, Confirmed, Cancelled) and cancel confirmed bookings before the event starts; cancelled tickets return to the event's available seats.
- Light and dark themes (persisted) and a responsive layout with a mobile navigation drawer and filter bottom sheet.

### Admin Features

- Role-guarded Admin Console at `/admin`, hidden from normal users.
- Create events with a unique code, category, start time, price in rupees (stored as paise) and initial seats.
- Edit events. Price changes never alter existing bookings.
- Add seats to an event (`POST /api/events/:id/add-seats`).
- Delete events that have no bookings. Deletion is blocked with `409 EVENT_HAS_BOOKINGS` otherwise.

## Tech Stack

| Layer | Technology | Why |
| --- | --- | --- |
| Backend runtime and API | Node.js, Express 4, TypeScript 5 | Typed REST API with structured middleware |
| Database and ODM | MongoDB 7 (`mongo:7`), Mongoose 8 | Unique indexes and atomic `findOneAndUpdate` with `$inc` |
| Validation | Zod 4 | Runtime request validation; unknown body fields are stripped |
| Auth and security | `jsonwebtoken`, `bcrypt` (10 rounds), `cors` | Stateless Bearer JWT auth and salted password hashing |
| Backend testing | Jest, ts-jest, Supertest | Unit and HTTP integration tests against a real MongoDB test database |
| Frontend | React 19, TypeScript, Vite, React Router 7 | Fast SPA with protected and admin routes |
| Styling and feedback | Tailwind CSS 4, `lucide-react`, `sonner` | Light/dark design system, icons and toasts |
| Frontend lint and tests | `oxlint`, Vitest, React Testing Library | Static analysis and component tests |

Exact versions are in `backend/package.json` and `frontend/package.json`.

---

## Architecture

### Backend Layering

```text
Request -> Routes -> Middleware (auth / validation) -> Controllers -> Services -> Repositories -> Mongoose Models (MongoDB)
                                                                                                       |
Error   <- errorHandler <------------------------------------------------------------------------------+
```

- Routes map HTTP methods and paths to middleware (`authenticate`, `requireAdmin`, `validateBody`, `validateQuery`, `validateObjectId`) and controllers.
- Controllers read validated input, call services and serialize the HTTP response. They contain no business rules.
- Services enforce business rules, throw domain errors, perform atomic reservations and cancellations, and run compensation rollbacks.
- Repositories are the only layer that talks to Mongoose.

### Folder Structure

```text
ticket_booking/
├── docker-compose.yml              # MongoDB 7 container (port 27017)
├── README.md
├── docs/
│   ├── test-report.txt             # Saved backend coverage and frontend test output
│   └── screenshots/                # Application screenshots used in this README
├── prompts/
│   ├── session-transcript.jsonl    # Antigravity session transcript (credentials and local paths redacted)
│   └── claude-chat.md              # Claude shared chat link
├── backend/
│   ├── .env.example
│   ├── jest.config.js
│   ├── package.json
│   ├── src/
│   │   ├── app.ts                  # Express app, /health, routes, errorHandler
│   │   ├── server.ts               # DB connection and HTTP server entry
│   │   ├── seed.ts                 # Seeds the admin user and 10 sample events
│   │   ├── config/                 # db.ts (connection and tickets_test guard)
│   │   ├── routes/                 # auth, event, booking routes
│   │   ├── controllers/            # HTTP request/response handlers
│   │   ├── services/               # Business rules and atomic workflows
│   │   ├── repositories/           # Mongoose queries and atomic updates
│   │   ├── models/                 # User, Event, Booking schemas
│   │   ├── validators/             # Zod schemas (auth, event, booking)
│   │   ├── middleware/             # authenticate, requireAdmin, validate, errorHandler
│   │   ├── errors/                 # AppError hierarchy (400/401/403/404/409)
│   │   └── utils/                  # jwt, password (bcrypt), regex escaping
│   └── tests/
│       ├── health.test.ts
│       ├── setup.ts                # Real MongoDB (tickets_test) lifecycle
│       ├── helpers/                # Test users and JWT helpers
│       ├── integration/            # 14 Supertest suites
│       └── unit/                   # 5 unit suites
└── frontend/
    ├── .env.example
    ├── package.json
    ├── vercel.json                 # SPA fallback rewrite for React Router
    ├── vite.config.ts              # Proxies /api to http://localhost:5000
    ├── vitest.config.ts
    ├── src/
    │   ├── App.tsx
    │   ├── api/                    # client.ts and auth, events, bookings modules
    │   ├── context/                # AuthContext, ThemeContext
    │   ├── pages/                  # Events, Bookings, Admin, Login, Register, 403, 404
    │   ├── components/             # Layout, auth, events, bookings, admin, ui
    │   ├── hooks/                  # usePageTitle, useDebouncedValue
    │   ├── types/                  # Shared API types
    │   └── utils/                  # Formatters, validation, search params, themes
    └── tests/                      # 4 Vitest + React Testing Library files
```

### Error Response Format

Every API error is normalized by `backend/src/middleware/errorHandler.ts`:

```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable explanation"
  }
}
```

- `ZodError` returns `400 VALIDATION_ERROR`.
- `AppError` subclasses return their configured status and code, for example `INVALID_ID`, `INVALID_CREDENTIALS`, `INVALID_TOKEN`, `DUPLICATE_EVENT_CODE`, `EMAIL_ALREADY_EXISTS`, `EVENT_NOT_FOUND`, `EVENT_ALREADY_STARTED`, `INSUFFICIENT_SEATS`, `EVENT_HAS_BOOKINGS`, `BOOKING_NOT_FOUND`, `BOOKING_ALREADY_CANCELLED`.
- MongoDB duplicate key errors (`11000`) map to `409` (`DUPLICATE_EVENT_CODE`, `EMAIL_ALREADY_EXISTS` or `CONFLICT`).
- Unexpected errors return `500 INTERNAL_ERROR` with a generic message and no stack trace.

---

## Prerequisites

- Node.js 20 or later (developed and tested on v24.19.0) and npm.
- MongoDB: Docker with Docker Compose (`docker-compose.yml` runs `mongo:7` on port 27017), a local MongoDB server, or a MongoDB Atlas URI.
- Windows PowerShell: if `npm` fails with an execution policy error (`npm.ps1` cannot be loaded), use `npm.cmd` instead. The commands below use `npm.cmd`.

---

## Setup and Run Locally

### 1. Start MongoDB

From the repository root:

```powershell
docker compose up -d
```

Or use a local MongoDB / Atlas URI and set it in `backend/.env`.

### 2. Backend: install, configure, seed, run

```powershell
Set-Location backend
npm.cmd install
Copy-Item .env.example .env
```

Default values in `backend/.env.example`:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/tickets_dev
MONGODB_URI_TEST=mongodb://127.0.0.1:27017/tickets_test
JWT_SECRET=change-me-in-production
JWT_EXPIRES_IN=1d
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=change-me-admin-password
```

Change `JWT_SECRET` and `ADMIN_PASSWORD` for any real deployment.

Seed the database. This creates the admin user and 10 sample upcoming events across all four categories, including a very-low-seat event (`CONC-VIP-26`) and a free event (`CONF-OSS-26`). The seed script is idempotent, so running it again does not create duplicates.

```powershell
npm.cmd run seed
```

Start the API (default `http://localhost:5000`):

```powershell
npm.cmd run dev
```

Other backend scripts: `npm.cmd run build`, `npm.cmd start`, `npm.cmd test`, `npm.cmd run test:coverage`.

### 3. Frontend: install and run

In a second terminal from the repository root:

```powershell
Set-Location frontend
npm.cmd install
Copy-Item .env.example .env
npm.cmd run dev
```

Open the URL printed by Vite (default `http://localhost:5173`). `vite.config.ts` proxies `/api` to `http://localhost:5000`, and `.env.example` sets `VITE_API_BASE_URL=/api`.

### Seeded Admin and Registration

| Account | Email | Password |
| --- | --- | --- |
| Admin (seeded) | value of `ADMIN_EMAIL` (default `admin@example.com`) | value of `ADMIN_PASSWORD` (default `change-me-admin-password`) |

Registering through `/register` or `POST /api/auth/register` always creates a normal user (`role: "user"`). A role sent by the client is ignored. Admins exist only through the seed script.

---

## API Reference

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/health` | Public | Liveness probe, returns `{ "status": "ok" }` |
| `POST` | `/api/auth/register` | Public | Register a normal user |
| `POST` | `/api/auth/login` | Public | Log in and receive a JWT and the user |
| `GET` | `/api/events` | Bearer JWT | List upcoming events (`startsAt > now`), soonest first |
| `GET` | `/api/events/search` | Bearer JWT | Search upcoming events by `name`, `venue`, `category`, `from`, `to`, `minPrice`, `maxPrice` |
| `POST` | `/api/events` | Admin | Create an event |
| `PUT` | `/api/events/:id` | Admin | Update an event |
| `DELETE` | `/api/events/:id` | Admin | Delete an event that has no bookings |
| `POST` | `/api/events/:id/add-seats` | Admin | Increase `seatsAvailable` by a positive integer `seats` |
| `POST` | `/api/events/:id/book` | Bearer JWT | Book tickets for an upcoming event |
| `GET` | `/api/bookings/me` | Bearer JWT | The caller's bookings, newest first, with event summary |
| `POST` | `/api/bookings/:id/cancel` | Bearer JWT (owner) | Cancel a confirmed booking before the event starts |

Search parameters: `name` and `venue` are case-insensitive partial matches (regex characters are escaped); `category` is an exact match; `from` and `to` are ISO dates; `minPrice` and `maxPrice` are integer paise. All filters combine with AND, and past events are never returned.

<details>
<summary>Request and response examples (register, login, create event, search, book, cancel)</summary>

Register (`POST /api/auth/register` -> `201`):

```json
// Request
{
  "name": "Aryan Singhaniya",
  "email": "aryan@example.com",
  "password": "password123"
}
```

```json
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

Login (`POST /api/auth/login` -> `200`):

```json
// Request
{
  "email": "aryan@example.com",
  "password": "password123"
}
```

```json
// Response
{
  "token": "<jwt-token>",
  "user": {
    "id": "675c1234abcd5678ef901234",
    "name": "Aryan Singhaniya",
    "email": "aryan@example.com",
    "role": "user"
  }
}
```

Create event (`POST /api/events`, admin -> `201`; `price` is integer paise):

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
```

```json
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
    "seatsAvailable": 120
  }
}
```

Search (`GET /api/events/search?name=rock&venue=bengaluru&category=concert&minPrice=100000&maxPrice=300000` -> `200`):

```json
{
  "events": [
    {
      "id": "675c1234abcd5678ef905678",
      "code": "CONC-ROCK-26",
      "name": "Midnight Rock Live",
      "price": 249900,
      "seatsAvailable": 120
    }
  ]
}
```

Book (`POST /api/events/:id/book` -> `201`):

```json
// Request
{
  "tickets": 2
}
```

```json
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

Cancel (`POST /api/bookings/:id/cancel`, empty body -> `200`):

```json
{
  "booking": {
    "id": "675c1234abcd5678ef909999",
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

### Unique event code

- `models/Event.ts`: `code` is `unique`, `uppercase`, `trim`.
- `validators/event.validator.ts`: create and update schemas trim and uppercase the code.
- `services/event.service.ts`: `createEvent` and `updateEvent` check for an existing code (an event may keep its own code on update) and throw `409 DUPLICATE_EVENT_CODE`.
- `middleware/errorHandler.ts`: maps Mongo duplicate key errors (`11000`) to the same `409`.

### Ticket count

- `validators/booking.validator.ts`: `tickets` must be an integer `>= 1` (`0`, `-1`, `2.5`, `"abc"`, `null` and missing are rejected with `400`).
- `repositories/event.repository.ts`: `reserveSeats` requires `seatsAvailable >= tickets`; otherwise `booking.service.ts` throws `409 INSUFFICIENT_SEATS`. Seats stay unchanged on every rejection.

### No past events

- `repositories/event.repository.ts`: listing and search always filter `startsAt > now`, and `reserveSeats` includes the same condition.
- `services/booking.service.ts`: booking a started event returns `409 EVENT_ALREADY_STARTED`.

### Booking record with price snapshot

- `services/booking.service.ts`: `bookEvent` stores `unitPrice` (event price at booking time), `totalPrice = unitPrice * tickets`, `status: confirmed` and `bookedAt`. Later price edits never change existing bookings.

### Cancellation

- `services/booking.service.ts`: `cancelBooking` loads the booking (`404`), checks ownership (`403 FORBIDDEN`), rejects already-cancelled bookings (`409 BOOKING_ALREADY_CANCELLED`) and started events (`409 EVENT_ALREADY_STARTED`), then atomically flips `confirmed` to `cancelled` via `bookingRepository.cancelIfConfirmed` and only then returns the seats with `eventRepository.incrementSeats`. A booking cannot be cancelled twice, even under parallel requests.

---

## Design Decisions

- **Integer paise for money.** `Event.price`, `Booking.unitPrice` and `Booking.totalPrice` are integers, which avoids floating-point rounding bugs. The frontend converts rupees to paise and formats with `Intl.NumberFormat('en-IN')`.
- **Price snapshot on bookings.** Each booking stores its own `unitPrice` and `totalPrice`.
- **Atomic `findOneAndUpdate` with `$inc` instead of transactions.** Seat reservation and cancellation are single-document conditional updates, which prevents overselling on a standalone MongoDB (the `mongo:7` container) without needing a replica set. Concurrency tests fire parallel requests with `Promise.all`.
- **Compensation rollback.** If seats are reserved but creating the booking fails, `bookEvent` restores the seats before rethrowing.
- **Delete blocked when bookings exist.** `eventService.deleteEvent` returns `409 EVENT_HAS_BOOKINGS` rather than orphaning or cascading historical bookings.
- **Real MongoDB for tests.** Tests use a separate `tickets_test` database, not an in-memory server. `getTestMongoUri()` in `config/db.ts` refuses to run against any other database name so development data is never wiped.
- **Admin only through seed.** Public signup cannot grant elevated roles.
- **UTC dates.** The API stores and returns UTC; the frontend displays local time.

---

## Testing

### Running tests

Backend (MongoDB must be running):

```powershell
Set-Location backend
npm.cmd test
npm.cmd run test:coverage
```

Frontend:

```powershell
Set-Location frontend
npm.cmd test
npm.cmd run lint
npm.cmd run build
```

### TDD approach

The backend was built in Red-Green-Refactor cycles: failing tests first (confirmed failing before implementing), then minimal code, then refactors (password utilities and error handling, atomic booking and cancellation, search filter building). Some early event and booking endpoints were implemented in a single GREEN step that covered several RED suites, so a few commits are coarser than ideal. The frontend has component tests but was not built strictly test-first.

### Test suites

| Group | Suites | Scope |
| --- | --- | --- |
| Backend smoke | `health` | `/health` endpoint |
| Backend integration: auth and guards | `auth.register`, `auth.login`, `auth.middleware`, `requireAdmin` | Registration, login, `401` token checks, `403` admin checks |
| Backend integration: events | `events.create`, `events.list`, `events.search`, `events.update`, `events.delete`, `events.addSeats` | CRUD, upcoming sort, combined search filters and regex escaping, delete guard, seat additions |
| Backend integration: bookings | `bookings.book`, `bookings.concurrency`, `bookings.me`, `bookings.cancel` | Validation, price snapshot, parallel booking and cancellation atomicity, ownership |
| Backend unit | `authenticate`, `jwt`, `errorHandler`, `event.service`, `booking.service` | Edge branches, Mongo `11000` and `500` mapping, seat rollback |
| Frontend (Vitest + RTL) | `EventCard`, `BookEventModal`, `LoginPage`, `BookingItem` | Disabled `Sold out` / `Started`, ticket counter bounds, form validation, cancel button visibility |

### Test report

Full output is in [docs/test-report.txt](docs/test-report.txt).

Backend: 20 suites passed, 116 tests passed. Statements 97.61%, branches 79.16%, functions 98.86%, lines 97.6%.

Frontend: 4 test files passed, 7 tests passed.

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

| Screen | Image |
| --- | --- |
| Login | ![Login](docs/screenshots/login.jpg) |
| Events dashboard (dark) | ![Events dashboard (dark)](docs/screenshots/events-dark.jpg) |
| Booking modal | ![Booking modal](docs/screenshots/booking-modal.jpg) |
| My Bookings | ![My Bookings](docs/screenshots/my-bookings.png) |
| Admin Console | ![Admin Console](docs/screenshots/admin.jpg) |
| Admin create/edit event form | ![Admin create/edit event form](docs/screenshots/admin-form.jpg) |

---

## Known Limitations and Future Work

- `GET /api/events/search` accepts a single category. When several categories are ticked in the sidebar, the frontend omits `category` from the request and filters client-side.
- The Admin Console lists upcoming events only (it uses `GET /api/events`), so past events cannot be viewed or edited there.
- Hide sold out and sorting are done client-side.
- No pagination on event lists, search or `/api/bookings/me`.
- No payment gateway, confirmation emails or ticket PDFs; bookings are confirmed immediately.
- Render free-tier cold start: the hosted backend spins down after 15 minutes of inactivity, so the first request after idle takes ~30–50 seconds.

---

## My AI Usage

### Tools used

- Antigravity (Gemini): my in-IDE coding agent. It wrote most of the backend tests and code, the frontend, and a first draft of this README.
- Claude (claude.ai): used outside the IDE for planning, designing the phase-by-phase prompts, reviewing the agent's reports, giving feedback on UI screenshots, and reviewing this README.

Both chat histories are available in [prompts/](prompts/) ([`session-transcript.jsonl`](prompts/session-transcript.jsonl) and [Claude shared chat](https://claude.ai/share/2d6d80f1-8c40-493a-a122-c9bbb912169c), also saved in [`claude-chat.md`](prompts/claude-chat.md)). Only credentials, personal information and local paths were redacted.

### How I used them

- Planning (Claude): I compared stacks and chose MongoDB, Express, React and Node with TypeScript. Claude suggested atomic findOneAndUpdate with $inc instead of multi-document transactions, because transactions need a replica set and my local MongoDB is standalone. I also used it to split the assignment into small Red-Green-Refactor prompts.
- Backend (Antigravity): I gave the agent one phase at a time. For RED it wrote only failing Jest and Supertest tests and I ran them to confirm they failed. For GREEN it wrote minimal code, and for REFACTOR it cleaned up (password utilities, error classes, atomic booking and cancellation, search filter builder). A standing first prompt fixed the rules: routes, controllers, services, repositories, Zod validation, one error format, integer paise, and no git commands for the agent.
- Frontend (Antigravity): it scaffolded the React and Tailwind app, API client, route guards, booking modal, My Bookings page and Admin Console. I tested it in the browser and used Claude for feedback on screenshots. That led to the left filter sidebar, a wider layout, "Free" for Rs 0 events and fixing the duplicated "Admin Admin" label.
- Coverage and docs: the agent helped find uncovered branches (error handler, JWT, booking rollback path) and wrote tests for them. Branch coverage rose from about 60% to about 79%. The agent drafted the README from the code and I checked the facts.

### Where I caught problems or the AI got things wrong

- Bundled GREEN step: after several RED suites (list, search, update, delete, add-seats, booking), one GREEN prompt implemented all the endpoints at once, so some commits are coarser than a strict Red-Green-Refactor history should be.
- Concurrency test passed immediately: the parallel-booking test was green as soon as I wrote it because the earlier GREEN step already used an atomic conditional update. The later "REFACTOR" was mostly cleanup.
- Unfilled prompt template: I once sent a prompt that still contained the placeholders `<endpoint>` and `<cases above>`. The agent asked for details and built nothing, so cancellation and "My Bookings" were missing until I re-sent proper RED and GREEN prompts.
- Incomplete search at first: the first search handled only name; venue, category, date range and price range were added later.
- Commit messages: the agent kept proposing large bundled commit messages, so I wrote smaller ones myself.

### What I did myself

- Chose the stack and the design decisions (integer paise, price snapshot, delete blocked when bookings exist, real MongoDB for tests, admin only from seed).
- Ran every test suite, build and lint, reviewed diffs, and made all git commits manually.
- Tested the app in the browser on desktop and mobile widths in light and dark themes, and took the screenshots.

### Reflection

AI saved the most time on repetitive validation tests, test setup and Tailwind layouts. It was weakest on large or vague prompts: it did too much in one step, which hurt the commit history and the TDD story. Small, phase-scoped prompts and running the tests myself worked much better. Next time I would keep one commit per phase from the start. I also learned why atomic updates and a price snapshot matter in a booking system, and I can explain those choices in the code.

### Transparency notes

- AI-assisted commits carry a `Co-authored-by` trailer.
- Some early commits are larger than ideal because of the bundled GREEN step described above.

---

## Submission Checklist

- [x] `prompts/` contains the Antigravity export and the Claude shared chat link (`claude-chat.md`)
- [x] AI-assisted commits include the `Co-authored-by:` trailer
- [x] `docs/screenshots/` contains every image referenced above
- [x] `docs/test-report.txt` generated from the backend coverage run and frontend tests
- [x] `README.md` with setup, API reference, business rules, design decisions and `My AI Usage`

