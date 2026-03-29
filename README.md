# LaCantina

Campus canteen pre-ordering: **Canteen → Stall → Food items**, with roles for **students**, **stall owners**, and **admins**.

## Tech stack

| Layer | Path | Stack |
|--------|------|--------|
| Frontend | `lacantinacode/canteen-system/client` | React, Vite, Tailwind |
| Backend | `lacantinacode/canteen-system/server` | Node.js, Express, MongoDB (Mongoose) |
| QA | `qa` | API / logic / security test runner |
| Docs | `docs` | Plan, ADRs (`DECISIONS.md`), architecture, changelog |

## Prerequisites

- **Node.js** (LTS recommended)
- **MongoDB** (local or Atlas)

## Quick start

### Backend

```bash
cd lacantinacode/canteen-system/server
npm install
```

Create **`lacantinacode/canteen-system/server/.env`**:

```env
MONGO_URI=mongodb://localhost:27017/canteen
CLIENT_ORIGIN=http://localhost:5173
PORT=5000
```

Seed demo data (recommended):

```bash
npm run seed
```

Run:

```bash
npm run dev
```

API base: `http://localhost:5000/api`

### Frontend

```bash
cd lacantinacode/canteen-system/client
npm install
```

Optional **`lacantinacode/canteen-system/client/.env`**:

```env
VITE_API_URL=http://localhost:5000/api
```

Run:

```bash
npm run dev
```

App: `http://localhost:5173`

## Demo credentials (after `npm run seed`)

| Role | Email | Password |
|------|--------|----------|
| Admin | `admin@lacantina.com` | `Admin@1234` |
| Stall owner | `owner.southindian@lacantina.com` | `Owner@1234` |
| Student | `student@demo.com` | `Student@123` |
| QA harness student | `student@test.com` | `Password123` |

## QA

```bash
cd qa
npm install
npm run run:all
npm run report
```

Requires the backend running and a seeded DB (includes `student@test.com`).

## Production build (client)

```bash
cd lacantinacode/canteen-system/client
npm run build
```

Output: `dist/`

## Deployment notes

- **Frontend (e.g. Vercel / Netlify):** root directory `lacantinacode/canteen-system/client`, build `npm run build`, publish `dist`.
- Set **`VITE_API_URL`** to your production API (e.g. `https://your-api.example.com/api`).
- **Backend (e.g. Render):** root `lacantinacode/canteen-system/server`, start `npm start`.
- Set **`MONGO_URI`**, **`CLIENT_ORIGIN`** (your deployed frontend URL) for CORS.

## Repo hygiene

Do not commit `node_modules/`, `dist/`, or `.env`. See **`.gitignore`**.
