# PawRadar

[![Live App](https://img.shields.io/badge/Live%20App-pawradar--ctd.vercel.app-FF6B35?style=flat-square&logo=vercel&logoColor=white)](https://pawradar-ctd.vercel.app/)
[![React 19](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Node.js 24](https://img.shields.io/badge/Node.js-24-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Prisma 7](https://img.shields.io/badge/Prisma-7-2D3748?style=flat-square&logo=prisma&logoColor=white)](https://www.prisma.io/)
[![Tests](https://img.shields.io/badge/Tests-847%20Passing%20(62%20Suites)-10B981?style=flat-square)](#-testing)

A full-stack community pet alert network built with React, TypeScript, Node.js, Express, and PostgreSQL that helps pet owners and neighbors report lost or found pets, explore approximate ZIP-level locations on an interactive map, manage reports through reunion, and track live community reunion metrics.

## 🚀 Live Demo

- **Frontend Live Site:** https://pawradar-ctd.vercel.app/
- **Backend Live API:** https://pawradar.onrender.com
- **Frontend Repo:** [/frontend](frontend)
- **Backend Repo:** [/backend](backend)
- **API Documentation (Swagger UI):** https://pawradar-ctd.vercel.app/api/docs (local: `http://localhost:8080/api/docs`)

### Deployment Architecture

- **Frontend (Vercel):** Hosts the Vite React application at `https://pawradar-ctd.vercel.app/` and forwards all `/api/*` requests to Render via [frontend/vercel.json](frontend/vercel.json) (`https://pawradar.onrender.com/api/:path*`). Proxying through Vercel keeps API calls same-origin with the frontend so the `HttpOnly` authentication cookie remains first-party across modern browsers without third-party cookie blocking.
- **Backend (Render):** Runs the Express + TypeScript API as a managed Node.js web service at `https://pawradar.onrender.com`, connected to the shared **Neon PostgreSQL** database.
- **Why Render instead of Vercel Serverless Functions for the backend:** Vercel serverless functions enforce a **4.5 MB per-request body limit**, which is too small for multi-photo pet reports (PawRadar supports up to **5 photos at 5 MB each, up to 25 MB total**). Hosting the backend on Render enables full multipart uploads, server-side Sharp EXIF/GPS stripping, and WebP conversion before storing images on Cloudinary.

## 🧠 Problem Statement

When a family pet goes missing, the first few hours are critical, yet vital information quickly gets scattered across disconnected places:

- Paper flyers reach only a small physical radius and quickly weather or disappear.
- Social media posts get buried across fragmented neighborhood groups with no structured search or filtering.
- Pet owners, finders, and local volunteers struggle to track sightings, verify status updates, or know whether a pet has already made it home safely.

PawRadar is built for pet owners, compassionate finders, and local communities. It brings Lost, Found, and Reunited reports into one organized, searchable, privacy-first platform so communities can act fast and reunite pets with their families.

## 🎯 Features

- **Interactive Community Map:** Leaflet + OpenStreetMap view plotting recent reports at approximate ZIP-code coordinates with overlapping marker separation and clickable pet previews.
- **Searchable Pet Directories:** Dedicated **Lost Pets**, **Found Pets**, and **Reunited Pets** directories with real-time keyword search, pet type, size, gender, status, and sort filters synced with the URL and pagination.
- **Dynamic Report Creation:** Seamless switching between **Lost Pet** (orange theme) and **Found Pet** (cyan theme), automatic City/State lookup from 5-digit US ZIP codes via Zippopotam.us, and drag-and-drop upload of up to 5 photos (5 MB each, 25 MB total).
- **Privacy-First Photo & Contact Protection:** Uploaded photos are validated, stripped of EXIF and GPS metadata with Sharp, resized and converted to WebP, and stored on Cloudinary. Reporter contact details are excluded from public listings and guest views, and revealed only to signed-in users on `ACTIVE` reports.
- **User Authentication & Safe Google Sign-In:** Email/password registration and login (`scrypt` hashing + `HttpOnly` JWT cookies with `tokenVersion` revocation), plus server-verified Google Sign-In and password-verified Google linking (`POST /api/auth/google/link`) to prevent account pre-hijacking.
- **Protected Routes & Report Management (`/profile`):** Summary counters (`Reports Filed`, `Active`, `Reunited`) alongside **My Reports**, allowing owners to **Edit**, **Mark Reunited** (`REUNITED SAFE`), or **Close Report** (`REPORT CLOSED`, archived off public listings).
- **Live Community Analytics (`/analytics`):** Real-time KPIs (`Active Lost`, `Active Found`, `Reunited Safe`, `Closed Reports`), Reunion Success Rate, Status Distribution bars, Last 30 Days Trends, and Breakdown by Pet Type, backed by a `resolvedAt` timestamp, database indexes, 60-second server cache with Promise deduplication, and `ETag` `304` support.
- **Responsive UI (Desktop, Tablet & Mobile):** Tailored layouts across desktop, tablet (`768x1024`), and mobile (`390x844`) with a mobile bottom navigation bar and floating `+` quick-report menu.
- **Form Validation, Error Handling & RESTful API Integration:** Client-side React Hook Form rules paired with server-side Joi validation, unified error responses, toast notifications, and TanStack Query caching.

## 📸 Screenshots

### Home Page & Interactive Community Map

![PawRadar Home Page and Interactive US Map](docs/screenshots/home-map.jpg)

### Pet Directories & Privacy-Gated Pet Details

| Lost Pets Directory (Search & Filters) | Pet Details & Signed-In Owner Contact |
| :---: | :---: |
| ![Lost Pets Directory](docs/screenshots/lost-directory.jpg) | ![Pet Details with Signed-In Owner Contact](docs/screenshots/pet-details.jpg) |

### Report Management & Live Community Analytics

| Profile & My Reports Dashboard | Live Community Analytics Dashboard |
| :---: | :---: |
| ![Profile and My Reports Dashboard](docs/screenshots/profile-my-reports.jpg) | ![Live Community Analytics Dashboard](docs/screenshots/analytics-dashboard.jpg) |

### Dynamic Report Creation Form

<p align="center">
  <img width="520" alt="Create Pet Report Form" src="docs/screenshots/create-report.jpg" />
</p>

### Responsive Design (Mobile 390x844 & Tablet 768x1024)

![Responsive Mobile 390x844 and Tablet 768x1024 Layouts](docs/screenshots/responsive-mobile-tablet.jpg)

## 🛠 Tech Stack

### Frontend

- React 19 + TypeScript
- Vite
- React Router v8
- TanStack Query (server state & caching)
- React Hook Form (form state & validation)
- React Leaflet + Leaflet (interactive OpenStreetMap maps)
- `@react-oauth/google` (Google Identity Services)

### Backend

- Node.js 24 + Express 4 (REST API), written in TypeScript (`strict`)
- Authentication: email/password (`scrypt`) + Google Sign-In (`google-auth-library`), with a JWT in an `HttpOnly` cookie
- Validation & Security: Joi, Helmet, CORS, `express-rate-limit`
- Photo Pipeline: Multer, Sharp (EXIF/GPS stripping & WebP conversion), Cloudinary
- API Docs: Swagger UI (`swagger-ui-express`) + OpenAPI 3 ([backend/docs/openapi.yaml](backend/docs/openapi.yaml))

### Database & Cloud Services

- PostgreSQL with Prisma ORM v7 (local Postgres or hosted [Neon](https://neon.tech/))
- Cloudinary (processed pet photo storage & delivery)
- Zippopotam.us (US ZIP code geolocation lookup)
- Vercel (frontend + `/api/*` rewrite proxy) & Render (backend web service)

### Tooling

- Git & GitHub
- `dotenv` (environment variables) & root [Makefile](Makefile)
- ESLint / Prettier / TypeScript type checking
- Jest + Supertest (backend tests) & Vitest + React Testing Library + MSW (frontend tests)

### System Architecture

![PawRadar System Architecture](docs/screenshots/system-architecture.png)

### Database Architecture (Prisma / PostgreSQL)

![PawRadar Database Architecture](docs/screenshots/database-architecture.png)

## 📁 Project Structure

```text
fall-practicum-js-team4/
├── Makefile                     # make install, make dev, make test
├── frontend/
│   ├── vercel.json              # production /api/* proxy + SPA fallback
│   ├── .env.example             # VITE_API_URL, VITE_GOOGLE_CLIENT_ID
│   ├── src/
│   │   ├── app/                 # React Query client & providers
│   │   ├── components/          # shared UI, navigation, modals, toast
│   │   ├── context/             # AuthContext
│   │   ├── features/            # report cards, forms, filters, map, hooks
│   │   ├── pages/               # Home, Directories, PetDetails, Profile, Analytics, Auth
│   │   ├── services/            # API clients (auth, reports, locations, analytics)
│   │   ├── validation/          # client-side form & photo rules
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── index.html
│   └── package.json
├── backend/
│   ├── docs/openapi.yaml        # API spec served at /api/docs
│   ├── .env.example             # backend environment configuration
│   ├── prisma/
│   │   ├── schema.prisma        # database models (User, PetReport, Location, PetPhoto, Message)
│   │   └── migrations/
│   ├── src/
│   │   ├── config/              # env, Prisma, Cloudinary, Google OAuth
│   │   ├── controllers/
│   │   ├── middleware/          # requireAuth, optionalAuth, photoUpload, validation, error handling
│   │   ├── routes/              # auth, reports, locations, analytics, docs, hello
│   │   ├── services/            # business logic, analytics cache, ZIP lookup, photo processing
│   │   ├── utils/               # AppError, asyncHandler, jwt, password
│   │   ├── validators/          # Joi request schemas
│   │   ├── types/               # adds req.user to Express's Request type
│   │   ├── app.ts
│   │   └── server.ts
│   ├── test/                    # 14 Jest + Supertest suites (TypeScript)
│   └── package.json
├── docs/
│   ├── auth.md                  # authentication API contract & error codes
│   ├── FE-E2E-SMOKE-TEST.md     # frontend smoke test checklist
│   └── screenshots/             # README UI screenshots & architecture diagrams
└── README.md
```

## ⚙️ Setup & Installation

### Prerequisites

- Node.js (`v24.22.1` or later, `>=24.22.1 <25`)
- npm
- PostgreSQL: installed locally, or a free hosted database on [Neon](https://neon.tech/) (see below)

### Quick Start (Root Makefile)

Copy `backend/.env.example` to `backend/.env` and `frontend/.env.example` to `frontend/.env`, fill in `DATABASE_URL` and `JWT_SECRET`, then run:

```bash
make install
cd backend && npm run db:migrate && cd ..
make dev
```

### Backend Setup

Create a `.env` file inside the `backend` folder by copying `backend/.env.example` and filling in `DATABASE_URL` and `JWT_SECRET` (plus optional Google OAuth and Cloudinary keys). Then:

```bash
cd backend
npm install
npm run db:migrate   # create/update the database tables
npm run dev
```

Backend runs on: `http://localhost:8080`

#### Using a hosted database (Neon) instead of local Postgres

1. Sign up at [neon.tech](https://neon.tech/) (free, no credit card) and create a project.
2. In the project dashboard click **Connect**, turn **Connection pooling off**, and copy the connection string.
3. In `backend/.env`, comment out the local `DATABASE_URL` and set it to the Neon string.
4. Create the tables on Neon, then start the server:

```bash
npm run db:deploy    # applies the migrations in prisma/migrations
npm run dev
```

Use `db:deploy` (not `db:migrate`) against Neon; create new migrations against your local database. To switch back, swap the `DATABASE_URL` lines again.

Authentication (endpoints, cookies, errors) is documented in [docs/auth.md](docs/auth.md).

API docs (Swagger UI) run at `http://localhost:8080/api/docs`. To test in Postman, import the spec from **Import -> Link ->** `http://localhost:8080/api/docs/openapi.json`. The spec lives in [backend/docs/openapi.yaml](backend/docs/openapi.yaml); update it when you add or change an endpoint.

### Frontend Setup

Create a `.env` file inside the `frontend` folder by copying `frontend/.env.example` (`VITE_API_URL=http://localhost:8080`, plus optional `VITE_GOOGLE_CLIENT_ID`). Then:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on: `http://localhost:5173`

### Environment Variables Reference

#### Backend (`backend/.env`)

| Variable | Required | Default / Example | Description |
|---|---|---|---|
| `PORT` | No | `8080` | Express server port |
| `DATABASE_URL` | Yes | `postgresql://user:pass@localhost:5432/pawradar?schema=public` | PostgreSQL or Neon connection string (pooling off for migrations) |
| `JWT_SECRET` | Yes | Generate with `openssl rand -hex 32` | Secret key used to sign session JWTs |
| `CLIENT_URL` | No | `http://localhost:5173` | Allowed frontend origin for CORS and cookies |
| `COOKIE_SAME_SITE` | No | `lax` | Cookie `SameSite` policy (`lax`, `strict`, or `none` over HTTPS) |
| `TRUST_PROXY` | Prod | Empty locally (`1` on Render) | Number of proxies in front of Express for per-user rate limiting |
| `GOOGLE_CLIENT_ID` | Optional | Empty | Google OAuth client ID (required for Google Sign-In & account linking) |
| `CLOUDINARY_CLOUD_NAME` | Optional | Empty | Cloudinary cloud name (required for photo uploads) |
| `CLOUDINARY_API_KEY` | Optional | Empty | Cloudinary API key (required for photo uploads) |
| `CLOUDINARY_API_SECRET` | Optional | Empty | Cloudinary API secret (required for photo uploads) |
| `ZIP_API_BASE_URL` | No | `https://api.zippopotam.us/us` | Base URL for US ZIP code lookup |
| `ZIP_API_TIMEOUT_MS` | No | `3000` | Timeout in milliseconds for ZIP lookup requests |

#### Frontend (`frontend/.env`)

| Variable | Required | Default / Example | Description |
|---|---|---|---|
| `VITE_API_URL` | Yes (local) | `http://localhost:8080` | Backend API origin (leave empty in production when using Vercel `/api/*` rewrite) |
| `VITE_GOOGLE_CLIENT_ID` | Optional | Empty | Google OAuth client ID matching backend `GOOGLE_CLIENT_ID` |

For additional module-specific details, see [backend/README.md](backend/README.md) and [frontend/README.md](frontend/README.md).

## 🧪 Available Scripts

### Root (`Makefile`)

```bash
make install          # Install backend and frontend dependencies
make dev              # Start backend (:8080) and frontend (:5173) together
make test             # Run all backend and frontend automated tests
```

### Frontend (`cd frontend`)

```bash
npm run dev           # Start Vite dev server
npm run build         # Type-check and build production bundle
npm run preview       # Preview production build locally
npm test              # Run all Vitest suites once
npm run test:watch    # Run Vitest in watch mode
npm run test:cov      # Run tests with coverage report
npm run lint          # ESLint
npm run typecheck     # TypeScript, no build output
npm run format        # Prettier: rewrite files
npm run format:check  # Prettier: fail if anything is unformatted (for CI)
```

### Backend (`cd backend`)

```bash
npm run dev           # Start with auto-reload (tsx watch, runs TypeScript directly)
npm run build         # Compile src/ to dist/
npm start             # Run the compiled app (dist/server.js)
npm test              # Run all tests (Jest)
npm run test:cov      # Run tests and print a coverage report
npm run lint          # ESLint
npm run typecheck     # TypeScript, no build output
npm run format        # Prettier: rewrite files
npm run format:check  # Prettier: fail if anything is unformatted (for CI)
npm run db:migrate    # Create/apply database migrations (development)
npm run db:deploy     # Apply existing migrations (production / Neon)
```

## ✅ Testing

PawRadar ships with **847 automated tests across 62 test suites**, runnable from the repository root with `make test`:

- **Backend (`14 suites`, `405 tests`):** Jest + Supertest in `backend/test/`
- **Frontend (`48 suites`, `442 tests`):** Vitest + React Testing Library + MSW in `frontend/src/`

### Running Backend Tests (`cd backend`)

```bash
npm test                     # all 405 backend tests (14 suites)
npm run test:cov             # tests + coverage table (writes backend/coverage/, gitignored)
npx jest test/auth.test.ts   # a single file
```

Tests do not need a live database: Prisma is replaced with an in-memory fake.

To add a backend test, create `backend/test/<name>.test.ts`:

- **Endpoint:** copy [backend/test/hello.test.ts](backend/test/hello.test.ts), which calls the app with Supertest with no running server needed.
- **Endpoint that needs a signed-in user or the database:** follow [backend/test/auth.test.ts](backend/test/auth.test.ts). `request.agent(app)` keeps the auth cookie between requests.
- **Plain function:** see [backend/test/jwt.test.ts](backend/test/jwt.test.ts).

### Running Frontend Tests (`cd frontend`)

Frontend tests use Vitest, React Testing Library, and MSW (`442 tests` across `48 suites`). Run `npm test` from `frontend/` or see [frontend/README.md](frontend/README.md#-testing) for full frontend testing details.

## 🔐 API Overview

Full, interactive reference: `http://localhost:8080/api/docs` (Swagger UI, backed by [backend/docs/openapi.yaml](backend/docs/openapi.yaml)).

### Authentication (`/api/auth`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public (rate-limited) | Create an account and sign in |
| `POST` | `/api/auth/login` | Public (rate-limited) | Sign in with email and password |
| `POST` | `/api/auth/google` | Public (rate-limited) | Sign in or register with a Google ID token |
| `POST` | `/api/auth/google/link` | Authenticated | Link a Google account after verifying current password |
| `PATCH` | `/api/auth/password` | Authenticated | Change password (invalidates older sessions via `tokenVersion`) |
| `POST` | `/api/auth/logout` | Public | Sign out and clear session cookie |
| `GET` | `/api/auth/me` | Authenticated | Return current user (`401` if signed out) |

Sessions use an `HttpOnly` cookie; see [docs/auth.md](docs/auth.md) for request/response formats and error codes.

### Pet Reports (`/api/reports`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/reports` | Public | List, filter, and paginate public reports (excludes closed reports and contact info) |
| `POST` | `/api/reports` | Authenticated | Create a `LOST` or `FOUND` report (JSON or multipart with up to 5 photos) |
| `GET` | `/api/reports/mine` | Authenticated | List signed-in user's own active, reunited, and closed reports |
| `GET` | `/api/reports/:id/public` | Public / Optional Auth | Public report details (`contactInfo` returned only to signed-in users on `ACTIVE` reports with `Cache-Control: private, no-store` and `Vary: Cookie`) |
| `GET` | `/api/reports/:id` | Authenticated (Owner) | Owner report details |
| `PATCH` | `/api/reports/:id` | Authenticated (Owner) | Update report fields, manage photos, or mark as `REUNITED` |
| `PATCH` | `/api/reports/:id/close` | Authenticated (Owner) | Close and archive a report off public listings |

### Locations, Analytics & Docs

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/locations/zip/:zip` | Public | Look up US city, state, and approximate coordinates for a 5-digit ZIP code |
| `GET` | `/api/analytics` | Public (60s cache + ETag) | Real-time community KPIs, reunion rate, 30-day trends, and pet type breakdown |
| `GET` | `/api/docs` | Public | Interactive Swagger UI |
| `GET` | `/api/docs/openapi.json` | Public | Raw OpenAPI 3 JSON specification (Postman import ready) |

## 🤝 Team & Collaboration

### Team Members

- **Shonta Pierce** - Full-Stack Developer
- **Natalia Goncharov** - Full-Stack Developer
- **Maria Usina** - Full-Stack Developer
- **Waleed Tarbosh** - Full-Stack Developer
- **Jonathan Stambuk** - Full-Stack Developer
- **Mikhail Rabotiagin** - Full-Stack Developer

### Workflow

- Jira sprints (`KAN-*` tickets) and GitHub Pull Requests for task tracking
- Feature branches (`feat/`, `fix/`, `docs/`) for all development
- Pull Requests required for every merge into `main`
- Peer code reviews and automated lint, typecheck, and test gates before merging

## 🧩 Development Process

- Agile, sprint-based workflow across weekly milestones
- Database schema and OpenAPI contracts defined early before frontend integration
- MVP scoped early (auth, reports CRUD, map, directories) followed by incremental feature delivery (Google Sign-In, photo upload + EXIF stripping, report closing, privacy-gated contact info, analytics dashboard, responsive mobile/tablet UI)
- End-to-end smoke testing ([docs/FE-E2E-SMOKE-TEST.md](docs/FE-E2E-SMOKE-TEST.md)) and production deployment verification on Vercel + Render

## 📌 Known Issues / Limitations

- **Render Free-Tier Cold Starts:** Because the backend runs on Render's free tier, the first API request after a period of inactivity may take roughly 30 to 50 seconds while the instance wakes up.
- **In-App Messaging & Notifications Not Yet Activated:** The `Message` model exists in the PostgreSQL schema, while the *Report Sighting*, *I'm the Owner*, and notification workflows are reserved for v2.
- **Account Settings & Password Reset UI:** Changing passwords is supported in the backend API (`PATCH /api/auth/password`), while the frontend Account Settings UI and forgotten-password reset flow are planned for v2.
- **US ZIP Codes Only:** Automated city/state geolocation currently supports 5-digit US ZIP codes via Zippopotam.us.

## 🛣 Future Improvements

- **Notifications:** Real-time alerts for new sightings, messages, and potential matches.
- **Account Settings & Password Recovery:** Frontend UI for email/password updates and a secure forgot-password reset flow.
- **Guest & In-App Messaging:** Activate *Report Sighting* and *I'm the Owner* workflows backed by the existing `Message` database table.
- **More Precise Locations:** Optional street-level location details when pet owners choose to share them.
- **AI-Assisted Pet Matching:** Automatically suggest potential Lost and Found matches from uploaded photos and report attributes.
- **International Support & Containerization:** Expand postal code lookups beyond the US and add Docker Compose for one-command local infrastructure.

## 🙌 Acknowledgments

- **Mentors:** Pavel Machuca & Alena Danilchenko
- **Code the Dream** instructors, staff, and practicum community
- Open-source libraries, tools, and services powering PawRadar (React, Vite, Express, Prisma, Leaflet, OpenStreetMap, Sharp, Cloudinary, Neon, Vercel, and Render)

## 📄 License

This project was created for educational purposes as part of Code the Dream.
