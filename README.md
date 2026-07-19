# Zooco — Daily Pet Reminders

A production-quality Progressive Web App for keeping up with a pet's daily routine — walks, meals, meds, grooming, vet visits — built as a frontend assignment for **ZOOCO**, a pet wellness startup.

> Built to match the provided Figma design while going beyond it with premium interactions, offline support, and full PWA installability.

---

## Overview

Zooco lets you schedule recurring reminders for your pets, track them against a horizontal calendar strip, and see a daily streak build up as you complete them. It works offline, installs like a native app, and syncs automatically once you're back online.

**Live scope note:** given the project timeline, the backend runs on SQLite by default so it works with zero cloud setup — the schema and code are Postgres/Neon-ready with a one-line config change (see [Deployment](#deployment-guide)).

---

## Features

### Core
- Reminders grouped by **Morning / Afternoon / Evening / Night**, with a one-tap toggle for a flat view
- Pending vs. Completed sections, with completed items visually separated and struck through
- Full CRUD: create, edit, delete (soft-delete, preserving streak history), complete/undo
- Recurring reminders: **Daily**, **Weekly**, or **Custom days of the week**
- Filters by pet, category, and completion status, plus live search
- Horizontal, scrollable calendar strip with animated day selection, doubling as the streak's visual "chain"

### Product polish
- Daily streak counter + today's completion % with an animated circular progress ring
- Context-aware motivational messages ("🐾 Browny is proud of you!")
- Confetti celebration when every reminder for the day is complete
- Skeleton loading states, empty states, undo snackbar on completion, toast notifications
- Confirmation dialog before deleting a reminder
- Spring-based micro-interactions throughout (cards, FAB, dialogs, checkboxes)
- Dark mode with persisted preference

### Offline & PWA
- Installable on desktop, Android, and iOS (standalone display mode, custom icons)
- Service worker via `next-pwa`: network-first caching for API data, cache-first for images
- IndexedDB (Dexie) mirrors reminders/pets/categories locally for true offline reads
- Optimistic updates on every mutation; failed writes queue locally and auto-replay when connectivity returns
- Visible offline banner while disconnected

---

## Architecture

**Pattern:** Feature-Sliced Design on the frontend, layered service/controller architecture on the backend.

```
entities   → domain data + types + base API hooks (reminder, pet, category)
features   → one user action each (CRUD form, completion toggle, filters, calendar, theme)
widgets    → composed sections of a screen (streak banner, reminders list, form dialog)
shared     → framework-agnostic UI primitives, hooks, and libs used everywhere
app        → Next.js App Router pages, layout, providers
```

**Why occurrences + history, not a per-day row per reminder:** `Reminder` is stored once as a recurring *definition* (title, time, frequency). `ReminderHistory` stores only the days it was actually completed. The API resolves "what's due today" on read by checking each reminder's frequency against the requested date — this keeps the data model small, makes streak calculation a simple backward walk over history, and means editing a reminder's time/frequency doesn't require rewriting hundreds of future rows.

**State management split:**
- **TanStack Query** owns all server data (reminders, pets, categories, streak) — caching, background refetch, and optimistic mutations.
- **Zustand** owns pure client/UI state only — selected date, active filters, dialog open state, theme. Nothing server-derived ever lives in a Zustand store, so there's a single source of truth.
- **Dexie (IndexedDB)** is the persistence layer beneath Query — every successful fetch is mirrored there, and every mutation made offline is queued there for replay.

---

## Folder Structure

```
zooco/
├── frontend/
│   ├── app/                     # Next.js App Router: layout, page, providers, manifest
│   ├── entities/
│   │   ├── reminder/             # types, zod schema, query keys, hooks, ReminderCard
│   │   ├── pet/                  # usePets()
│   │   └── category/             # useCategories()
│   ├── features/
│   │   ├── reminder-crud/        # form UI + create/update/delete mutations
│   │   ├── reminder-complete/    # optimistic complete/undo mutation
│   │   ├── reminder-filters/     # filter store + FilterBar
│   │   ├── calendar-strip/       # date selection store + CalendarStrip UI
│   │   └── theme-toggle/         # theme store
│   ├── widgets/
│   │   ├── home-header/          # AppHeader + StreakBanner
│   │   ├── reminders-list/       # grouped/pending/completed rendering
│   │   └── reminder-form-dialog/ # wires form to mutations + delete confirm
│   ├── shared/
│   │   ├── ui/                   # Button, Dialog, Toast, Card, Skeleton, FAB, etc.
│   │   ├── lib/                  # api client, dexie db, date/category helpers, cn()
│   │   ├── hooks/                # ui store, online status, sync queue
│   │   └── config/                # env
│   └── public/icons/             # PWA icons
│
├── backend/
│   ├── src/
│   │   ├── modules/
│   │   │   ├── reminder/         # schema (zod) · service · controller · routes
│   │   │   ├── pet/               # read-only reference data route
│   │   │   ├── category/          # read-only reference data route
│   │   │   └── streak/            # streak + today's completion route
│   │   ├── middleware/            # validate, errorHandler
│   │   ├── lib/                   # prisma client, ApiError, occurrence resolver, streak calc
│   │   ├── app.ts / server.ts
│   │   └── prisma/
│   │       ├── schema.prisma
│   │       └── seed.ts            # seeds Pets + Categories (reference data)
│
└── README.md
```

Every folder has one job. `entities` never imports from `features` or `widgets`; `features` never imports from `widgets`. This keeps the dependency graph one-directional and every piece independently testable.

---

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 15 (App Router), TypeScript (strict) |
| Styling | Tailwind CSS, custom design tokens |
| Animation | Framer Motion |
| Forms | React Hook Form + Zod |
| Server state | TanStack Query |
| Client state | Zustand |
| Offline storage | Dexie (IndexedDB) |
| PWA | next-pwa (Workbox under the hood) |
| Dates | date-fns |
| Backend | Node.js, Express, TypeScript |
| ORM / DB | Prisma + SQLite (dev) → Postgres/Neon (prod-ready) |
| Validation | Zod (shared schema shape between form and API) |

---

## Installation

Requires Node 18+.

```bash
# 1. Backend
cd backend
cp .env.example .env
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run prisma:seed
npm run dev              # → http://localhost:4000

# 2. Frontend (separate terminal)
cd frontend
cp .env.example .env.local
npm install
npm run dev               # → http://localhost:3000
```

Open `http://localhost:3000`. On first load the app fetches pets/categories/reminders from the API and caches them locally — try turning off your network afterward and reloading to see the offline path.

### Environment Variables

**backend/.env**
```
DATABASE_URL="file:./dev.db"
PORT=4000
```

**frontend/.env.local**
```
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

---

## API Documentation

Base URL: `http://localhost:4000/api`

| Method | Route | Description |
|---|---|---|
| GET | `/reminders?date&petId&categoryId&status&q` | List reminder occurrences due on `date`, with optional filters |
| GET | `/reminders/:id` | Get a single reminder definition |
| POST | `/reminders` | Create a reminder |
| PUT | `/reminders/:id` | Update a reminder |
| DELETE | `/reminders/:id` | Soft-delete a reminder (history preserved) |
| PATCH | `/reminders/:id/complete` | Body: `{ date }` — mark an occurrence complete |
| PATCH | `/reminders/:id/uncomplete` | Body: `{ date }` — undo completion |
| GET | `/pets` | List seeded pets (read-only) |
| GET | `/categories` | List seeded categories (read-only) |
| GET | `/streak?date` | `{ currentStreak, todayCompletionPct, todayTotal, todayCompleted }` |

All mutating routes validate their body with Zod and return `{ error: { message, details } }` on 4xx.

**Pets and categories are intentionally read-only** in this API — they're reference data, seeded via `prisma/seed.ts`. Add more by editing the seed array and re-running `npm run prisma:seed`; the frontend needs no changes since it always fetches these lists live.

---

## Deployment Guide

**Frontend → Vercel**
1. Import the `frontend/` folder as the project root in Vercel.
2. Set `NEXT_PUBLIC_API_URL` to your deployed backend URL.
3. Deploy — `next-pwa` generates the service worker as part of the build automatically.

**Backend → Railway**
1. Import `backend/` as the service root.
2. Provision a Postgres database (or connect Neon).
3. In `prisma/schema.prisma`, change:
   ```prisma
   datasource db {
     provider = "postgresql"   // was "sqlite"
     url      = env("DATABASE_URL")
   }
   ```
4. Set `DATABASE_URL` to your Postgres/Neon connection string and `PORT` per Railway's convention.
5. Run `npx prisma migrate deploy && npm run prisma:seed` once, then `npm start`.

No frontend code changes are required for either the SQLite→Postgres switch or for adding new pets/categories later.

---

## Screenshots

_Add screenshots here before submission:_

- `docs/screenshot-home-light.png` — Home screen, light mode
- `docs/screenshot-home-dark.png` — Home screen, dark mode
- `docs/screenshot-add-reminder.png` — Add Reminder form
- `docs/screenshot-offline.png` — Offline banner + cached data
- `docs/screenshot-installed.png` — Installed standalone PWA on mobile

---

## Future Improvements

- Swipe-to-delete gesture on reminder cards (currently delete lives inside the edit form)
- Custom animated date/time pickers in place of native `<input type="date/time">`
- Push notifications for reminder times (would need a service worker `push` handler + backend subscription store)
- Multi-user auth, so pets/reminders are scoped per account
- Server-driven pagination for very large reminder histories
- E2E test suite (Playwright) covering the CRUD + offline-sync flows

---

## Notes on Scope Decisions

Given the compressed timeline for this assignment, a few pragmatic calls were made and are documented here rather than left silent:

- **SQLite instead of live Postgres/Neon by default** — keeps `npm install && npm run dev` working with zero external provisioning. Swapping to Postgres is a one-line datasource change (see Deployment).
- **No bottom tab bar** — the Figma shows tab icons alongside "reminders," but since this assignment's functional scope is the single reminders screen, a non-functional tab bar was left out rather than shipping dead UI.
- **Native date/time inputs** rather than a fully custom animated calendar/time picker, to keep the CRUD flow accessible and keyboard-operable within the time available.
