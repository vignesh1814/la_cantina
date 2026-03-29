# LaCantina — Structured Execution Plan

**Created:** 2026-03-30  
**Purpose:** SDLC-style roadmap from QA inputs, architecture notes, and product goals.  
**Scope:** Full stack (`lacantinacode/canteen-system` client + server), QA harness (`/qa`), documentation (`/docs`).

---

## 1. Current system understanding

### 1.1 Product & stack

- **Product:** Campus canteen pre-ordering: **Canteen → Stall → FoodItem**; single-stall carts; orders materialized from cart server-side (price snapshot).
- **Backend:** Node.js, Express, MongoDB/Mongoose, JWT (`Authorization: Bearer`), express-validator, helmet, cors.
- **Frontend:** React 18, Vite 6, **react-router** + **react-router-dom** (both present in `package.json` — verify single routing stack), Tailwind 4, MUI/Radix and other UI libs.
- **QA harness:** `/qa` — Jest API/logic/security tests, Playwright UI smoke, orchestrated by `run-qa.js`; latest run reports **76/76 passed** against `http://localhost:5000` (2026-03-29).

### 1.2 Repository layout (authoritative paths)

| Area | Path |
|------|------|
| API | `lacantinacode/canteen-system/server/` |
| SPA | `lacantinacode/canteen-system/client/` |
| QA | `qa/` |
| Engineering docs | `docs/` |

### 1.3 Stale or generated artifacts (assumptions)

- **`qa/context.json`** — Appears auto-generated; lists frontend paths like `src/app/pages/*.tsx` while the live app uses `client/src/pages/*.jsx` and `App.jsx`. Treat as **inventory hint only**, not as source of truth for file paths.
- **`qa/logs/findings.json`** — Empty findings array in latest snapshot = no open failures from that run; does not prove absence of UX or static-analysis issues.

---

## 2. Issues extracted from `/qa` (and related signals)

### 2.1 Resolved in recent QA cycles (baseline — do not regress)

| ID / topic | Severity | Notes | QA reference |
|------------|----------|--------|--------------|
| Duplicate index on `Canteen.name` | Low (warning) | Remove redundant explicit index; `unique: true` suffices | `qa/reports/latest.md` |
| Stored XSS via `name` on register | **High** | `.escape()` on validated `name` before persistence | `qa/reports/latest.md` (ISSUE-01) |
| Order status state machine | **Medium** | Enforce `Placed → Preparing → Ready → Delivered` only | `qa/reports/latest.md` (ISSUE-02) |
| Admin menu `stallId` bypass | **Medium** | Validate MongoId for `stallId` on admin menu create | `qa/reports/latest.md` |
| Seed `insertMany` vs password hashing | **Critical** (historical) | Prefer `User.create()` / pre-hashed inserts | `qa/knowledge.json` (BUG-001) |

### 2.2 Open / unconfirmed weaknesses (QA knowledge base)

| Topic | Severity | Description | QA reference |
|-------|----------|-------------|--------------|
| Auth rate limiting | **High** (prod) | No limiter on login; brute-force risk noted, not asserted by tests | `qa/knowledge.json` · aligns with `docs/DECISIONS.md` ADR-004 |
| Unbounded list endpoints | **Medium** (scale) | Pagination absent; masked by small seed data | `qa/knowledge.json` · `docs/DECISIONS.md` ADR-008 |

### 2.3 Edge cases to monitor

- Cart add with `qty <= 0`
- Invalid vs non-existent ObjectIds (prefer 400/404 over raw 500)
- Stall-not-found vs invalid ID behavior  
Source: `qa/knowledge.json` · `qa/reports/latest.md`

### 2.4 Additional codebase observations (outside `qa/` but high impact for UX)

These align with static review captured in repo-root `ai-bug-report.md` and should be **re-verified** before changing:

- Axios response interceptor may normalize errors in a way that breaks `err.response?.data` patterns in pages.
- Cart API may omit `stallId` in the payload while the UI expects it for cross-stall warnings (`StallMenuPage`).
- Auth flows may navigate to a non-existent `/menu` route or double-navigate with `AuthContext` + pages.
- Missing ESLint config while `npm run lint` is defined.
- No global 404 route.

---

## 3. Fix priority

### High

1. **Product branding & UI theme** — App name **LaCantina** everywhere; Spanish-inspired rustic title typography; Telangana line-art motif accents; **provided seamless pattern** as main background with readable scrims/overlays (`#FDFBF5`-style base + dark teal accents per asset brief).
2. **Client–server contract for cart & errors** — Ensure cart responses include whatever the UI needs for stall locking; align error handling so users see server messages.
3. **Auth navigation correctness** — Single source of truth for post-login route; remove dead `/menu` references.
4. **Production security** — Rate limiting (or documented WAF) on `/api/auth/login` (and optionally register).

### Medium

5. **Order/cart edge cases** — Unavailable items blocked at cart add; consistent HTTP status for bad ObjectIds.
6. **Pagination** — `page`/`limit` on high-traffic list endpoints.
7. **Schema/HLD gaps** — `FoodItem.description`, canteen hours/ratings per `docs/DECISIONS.md` (if product needs them).
8. **Developer ergonomics** — ESLint config for client or remove/lint script adjustment.

### Low

9. **404 / empty states** — Catch-all route and friendlier empty states.
10. **QA `context.json` regeneration** — Point generator at `client/src` JSX structure to avoid misleading future agents.

---

## 4. Execution phases

### Phase 0 — Verification (no behavior change)

- Run `qa/run-qa.js` (or documented subset) with API + DB as required.
- Run `client` build (`npm run build`) and fix **breakage only**.
- Trace cart payload shape end-to-end (`cart.controller` / service → client contexts).

### Phase 1 — High-priority functional fixes

- Cart: expose `stallId` (and any fields needed for UI) consistently.
- API client: preserve structured errors for UI OR update all call sites to the new shape (single consistent approach).
- Auth: fix navigate targets; eliminate duplicate navigation.
- Replace `alert()`-only flows with in-app feedback where touched.

*Each change: reference QA item (e.g. knowledge edge case) or issue id in commit/docs.*

### Phase 2 — Branding & visual system

- Replace visible strings: `College Canteen Platform` → **LaCantina** (`index.html`, navbar, meta, package description where user-facing).
- Add webfont(s) for **Spanish-inspired** display typography (Google Fonts or self-hosted; subset for performance).
- Copy **Telangana pattern** asset from Cursor workspace assets into `client/public/` (or `src/assets/`), reference in global layout/CSS: `background-repeat`, appropriate `background-size`, fixed or scroll per design; **semi-opaque scrim** on content regions for readability.
- Subtle **line-art** flourishes (CSS/SVG dividers or corner ornaments) in palette consistent with existing Tailwind theme — no unrelated color systems.

### Phase 3 — Security & scale

- Rate limit auth routes (e.g. `express-rate-limit`) with sensible defaults and env-tunable limits.
- Introduce pagination on admin/owner order lists and public menus if warranted.

### Phase 4 — Documentation (continuous, finalized each phase)

Maintain and align (naming note: repo currently has `docs/DECISIONS.md`; user workflow also references `decisions.md` — **standardize on one filename** and link the other if both must exist):

| File | Role |
|------|------|
| `docs/plan.md` | This plan; update when scope shifts |
| `docs/architecture.md` | C4-style or module map: routes, models, client flows |
| `docs/changelog.md` | Dated entries per meaningful change |
| `docs/qa-report.md` | Issues from QA + verification evidence + fix links |
| `docs/DECISIONS.md` (or `decisions.md`) | ADRs and assumptions |

### Phase 5 — Reflect & re-scan

- Re-run `/qa` suite.
- Quick pass for new linter/type errors; update `docs/qa-report.md` with residual risk.

---

## 5. Testing mandate (per change)

| Layer | Command / action |
|-------|------------------|
| QA API/logic/security | From `/qa`: documented test runner against live server |
| Client build | `npm run build` in `client/` |
| Client static lint | `npm run lint` once ESLint config exists |
| Manual smoke | Login, browse stall, cart, checkout, order status, admin path |

If automation cannot run in an environment, record **assumptions and skips** in `docs/qa-report.md`.

---

## 6. Constraints (from project charter)

- Prefer **minimal, surgical** diffs; no blind rewrites.
- Do not remove working behavior without replacement.
- Every meaningful change logged; assumptions written; fixes tied to QA or tracked issue ids.

---

*Next step after this document: execute Phase 0 verification, then Phase 1 fixes, then Phase 2 branding per approved visual direction.*
