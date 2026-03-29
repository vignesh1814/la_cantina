# LaCantina — Architecture (concise)

**Last updated:** 2026-03-30

## System overview

- **Type:** MERN monorepo slice under `lacantinacode/canteen-system/`.
- **Domain model:** `Canteen` → `Stall` → `FoodItem`; `User` roles `student` | `stall_owner` | `admin`; `Cart` scoped per user with single-stall constraint; `Order` created from cart server-side.

## Backend (`server/`)

- **Entry:** `index.js` — Express app, route mounting, middleware (helmet, cors, JSON), error handler.
- **Layers:** `routes/` → `controllers/` → `services/` (e.g. order creation from cart) → `models/`.
- **Auth:** JWT in `Authorization: Bearer`; role checks on protected routes.
- **Validation:** `middleware/validate.middleware.js` (express-validator).

## Frontend (`client/`)

- **Entry:** Vite + `index.html` → `src/main.tsx` (verify on branch).
- **Routing:** `src/App.jsx` with `react-router-dom` routes for dashboard, stall menu, cart, orders, owner, admin.
- **State:** Context modules under `src/context/` (e.g. auth, cart).

## QA (`qa/`)

- Jest suites: API, logic, security; Playwright UI smoke; orchestration via `run-qa.js`.
- Generated/stale risk: `context.json` may not match current `src/` tree — use repo files as truth.

## Related documents

- High-level design narrative: [`HLD_Canteen_System.md`](./HLD_Canteen_System.md)  
- Decisions & debt: [`DECISIONS.md`](./DECISIONS.md)  
- Execution plan: [`plan.md`](./plan.md)
