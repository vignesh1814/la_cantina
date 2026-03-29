# LaCantina — Changelog

All notable engineering changes tracked at a meaningful granularity. Tie entries to QA items or ADRs where applicable.

## 2026-03-30

- **Added** `docs/plan.md` — Structured SDLC execution plan derived from `/qa` (`reports/latest.md`, `knowledge.json`, `context.json`, `logs/findings.json`), `docs/DECISIONS.md`, and live client/server layout verification.
- **Added** `docs/changelog.md`, `docs/qa-report.md`, `docs/architecture.md` — Baseline documentation scaffold per project charter.
- **Updated** `docs/DECISIONS.md` — ADR-019 documents the plan/qa-report/architecture/changelog split.
- **Fixed** `qa/phase4-generate-report.js` — Syntax error in template literal and incorrect `knowledge.json` path so `npm run report` works again.
- **Updated** `server/seed.js` — Adds QA harness student (`student@test.com / Password123`) to align with generated `/qa` login tests.
- **Updated** Orders API — `POST /api/orders` now supports body-based ordering (validated against `FoodItem`) while preserving cart-based ordering when no items are provided.
- **Updated** Client cart checkout — Handles `{ order: { _id } }` response shape and shows inline error instead of `alert()`.
- **Added** Client 404 page — `NotFoundPage` wired as catch-all route.
- **Branding/UI** — App name set to **LaCantina** in active UI (`client/index.html`, navbar), Spanish-inspired display font, Telangana pattern background applied with warm readability scrim, and password hint aligned to backend rules.
- **Fix** — Active client now reads stall menu API shape `{ stall, menu }` (was treating response as an array → empty menus); maps `imageUrl` for canteens, stalls, and food cards; removes full-page opaque `bg-background` that hid the line pattern; adds `TelanganaLineRule` + stronger pattern visibility.
