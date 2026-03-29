# LaCantina — Engineering Decision Log
**Project:** College Canteen Pre-Ordering Platform (LaCantina)  
**Stack:** MERN (MongoDB · Express · React · Node.js)  
**Maintained by:** Engineering + QA

> This document records every intentional decision made during development, seeding, and QA phases — including the rationale, alternatives considered, and known trade-offs.

---

## Table of Contents
1. [Architecture Decisions](#1-architecture-decisions)
2. [Database & Schema Decisions](#2-database--schema-decisions)
3. [Auth & Security Decisions](#3-auth--security-decisions)
4. [Seeding Decisions](#4-seeding-decisions)
5. [QA & Testing Decisions](#5-qa--testing-decisions)
6. [Known Technical Debt](#6-known-technical-debt)

---

## 1. Architecture Decisions

### ADR-001 · Multi-Canteen Hierarchy: Canteen → Stall → FoodItem
- **Decision:** Use a three-level hierarchy instead of a flat menu.
- **Rationale:** The campus has multiple physically distinct canteens (Annapurna, PEB, CocoCola). Each canteen has independent vendors (stalls). Grouping by canteen then stall mirrors real-world navigation and allows per-stall ownership.
- **Alternative rejected:** Flat menu with a single `canteenId` on each item — would prevent multi-stall canteens.
- **Impact:** Each Food Item references a `stallId`; each Stall references a `canteenId`. Queries are two-hops to get items for a canteen.

### ADR-002 · Single-Stall Cart (no cross-stall mixing)
- **Decision:** `Cart.stallId` is set on first item add. Subsequent adds from a different stall return 400.
- **Rationale:** Cross-stall orders cannot be fulfilled by a single stall owner. Each order belongs to exactly one stall. Mixing creates an unpayable multi-vendor transaction problem.
- **Alternative rejected:** Allow multi-stall carts + split orders at checkout. Rejected for complexity and because it requires payment splitting not in scope.
- **Location:** `server/controllers/cart.controller.js` — `ALLOW_CROSS_STALL_CART = false`
- **Trade-off:** Users must clear cart before switching stalls, which is a known UX friction point.

### ADR-003 · Order derived from Cart (not direct item POST)
- **Decision:** `POST /api/orders` reads the user's current cart and converts it to an order — no body payload needed.
- **Rationale:** Prevents the UI from sending inconsistent or stale price data. Cart is the single source of truth for the order. Prices are snapshotted from the live FoodItem records at order creation time.
- **Alternative rejected:** Accept items array in POST body — would allow price manipulation from client.
- **Location:** `server/services/order.service.js`

### ADR-004 · JWT-only auth (no sessions/cookies)
- **Decision:** Stateless JWT with 1-day expiry. Tokens stored/sent via `Authorization: Bearer` header.
- **Rationale:** Simpler than sessions for a mobile-first SPA. No server-side session storage needed.
- **Trade-off:** No refresh tokens; users must re-login after 24h. No active token revocation capability.
- **Known gap:** No rate limiting on `/api/auth/login` — brute force is theoretically possible.

---

## 2. Database & Schema Decisions

### ADR-005 · FoodItem has no `description` field in Mongoose schema
- **Decision:** `FoodItem.model.js` does not include a `description` field, despite the HLD specifying one.
- **Rationale:** Not implemented in the initial sprint to keep the schema minimal; descriptions were later deemed optional for MVP.
- **Impact:** The UI cannot display item descriptions. Seed script defines descriptions in FOOD_BY_TYPE data but they are silently ignored on insert.
- **Recommendation:** Add `description: { type: String, default: '' }` to FoodItem schema.

### ADR-006 · Canteen schema has no `description`, `openTime`, `closeTime`
- **Decision:** `Canteen.model.js` only stores `name`, `imageUrl`, `isActive`.
- **Rationale:** MVP scope reduction. Original HLD included `description`, opening/closing hours, and `averageRating`.
- **Impact:** UI cannot show canteen operational hours or ratings.
- **Recommendation:** Extend schema in next sprint per HLD section 3.1.

### ADR-007 · Duplicate index warning on Canteen `name`
- **Status:** Known, non-breaking  
- **Cause:** `name` has both `unique: true` in the field definition AND `canteenSchema.index({ name: 1 })` explicitly defined. Mongoose warns about this at startup.
- **Fix:** Remove the explicit `canteenSchema.index({ name: 1 })` line since `unique: true` already creates the index.
- **Location:** `server/models/Canteen.model.js` line 9

### ADR-008 · No pagination on list endpoints
- **Decision:** `/api/canteens`, `/api/owner/orders`, `/api/admin/orders` return unbounded lists.
- **Rationale:** MVP with small dataset. Campus has ~3 canteens, ~15 stalls, ~120 items.
- **Risk:** Performance degradation if data grows. Admin orders list will become unusably large in production.
- **Recommendation:** Add `?page=&limit=` query params to all list endpoints before public launch.

---

## 3. Auth & Security Decisions

### ADR-009 · Role baked into JWT payload
- **Decision:** JWT payload contains `{ userId, role }`. Role is re-read from token on every request without a DB lookup.
- **Rationale:** Performance — avoids a User DB query on every authenticated request.
- **Risk:** If a user's role is changed in the database, their existing JWT still carries the old role until expiry (max 1 day).
- **Mitigation:** Short (1d) token expiry limits the window. For a campus system this is acceptable.

### ADR-010 · No input sanitization for HTML in `name` field
- **Status:** ⚠️ Open issue (ISSUE-01 in QA report)
- **Finding:** `name` field accepts and stores raw HTML. `<script>alert(1)</script>` is stored verbatim.
- **Current mitigation:** React JSX escapes output by default, preventing execution in the main UI.
- **Remaining risk:** Any server-rendered page, email template, or admin tool that displays the name unsafely would execute the payload.
- **Decision:** Defer sanitization until a server-rendered or email feature is added. Add to backlog.
- **Recommended fix:** Add `body('name').trim().escape()` in `validate.middleware.js` or install `xss` package.

### ADR-011 · No order state machine transition guard
- **Status:** ⚠️ Open issue (ISSUE-02 in QA report)
- **Finding:** Orders can be set to any valid enum status regardless of current status. A `Delivered` order can be moved back to `Placed`.
- **Acknowledged in code:** `owner.controller.js` line 60 has comment: "Basic linear state machine enforcement could go here".
- **Decision:** Not implemented in MVP. Acceptable for internal staff use where accidental regression is a training issue.
- **Recommended fix:**
  ```js
  const TRANSITIONS = { Placed:['Preparing'], Preparing:['Ready'], Ready:['Delivered'], Delivered:[] };
  if (!TRANSITIONS[order.status].includes(newStatus)) return res.status(400).json({ error: 'Invalid transition' });
  ```

### ADR-012 · Admin can create FoodItems without `stallId`
- **Finding:** `POST /api/admin/menu` with no `stallId` returns 201 (Mongoose schema requires stallId — this passes through because `FoodItem.create(req.body)` is called directly without validation of stallId at the route level).
- **Root cause:** The `validateMenuItem` middleware only validates `name`, `price`, `category`. It does not validate `stallId`.
- **Impact:** Orphaned food items with no stall association can be created by admin.
- **Recommended fix:** Add `body('stallId').isMongoId()` to `validateMenuItem` or create a separate `validateAdminMenuItem` that includes it.

---

## 4. Seeding Decisions

### ADR-013 · Use `User.create()` not `User.insertMany()` for seeding users
- **Decision:** All user creation in `seed.js` uses `User.create()` (one-by-one for owners and students).
- **Rationale — discovered by QA:** `insertMany()` bypasses all Mongoose middleware including the `pre('save')` bcrypt hook. Initial seed used a two-phase pattern (`insertMany` with placeholder password → `o.save()` with new hash) but the second `save()` also triggers `pre('save')`, causing the already-hashed string to be hashed again, producing an irrecoverable hash. All owner logins returned 401.
- **Fix:** Sequential `User.create()` calls. Slower (14 bcrypt rounds instead of batch insert) but correct.
- **Trade-off:** Seed takes ~60s instead of ~2s for user creation. Acceptable for a one-time seed script.
- **Alternative for scale:** Pre-hash passwords with `bcrypt.hash()` and use `User.collection.insertMany()` (bypassing Mongoose entirely) if seed performance becomes critical.

### ADR-014 · Image URLs use Unsplash public CDN
- **Decision:** All `imageUrl` fields in seed data use `images.unsplash.com` URLs with `auto=format&fit=crop&q=80`.
- **Rationale:** No file storage (S3/Cloudinary) configured. Unsplash free API gives high-quality, relevant food images. URLs are stable and publicly accessible.
- **Risk:** Unsplash rate limits unauthenticated requests in heavy load scenarios.
- **Recommendation:** Move to Cloudinary or Supabase Storage before production.

### ADR-015 · Demo credentials are predictable by design
- **Decision:** Seed creates `student@demo.com / Student@123` as an easily-typed demo account.
- **Rationale:** For development, demos, and QA runs. Makes testing login flows trivial.
- **Risk:** If this seed is ever run in production, the account is a known weak credential.
- **Mitigation:** Seed script is not in startup scripts. Must be run manually with `node seed.js`.

---

## 5. QA & Testing Decisions

### ADR-016 · Live API testing over mocked unit tests
- **Decision:** QA runner (`qa/run-qa.js`) makes real HTTP calls to the running server rather than mocking the Express app.
- **Rationale:** Integration tests catch real issues (auth middleware, DB queries, route mounting) that unit tests with mocks would miss. The seed bug (ADR-013) was only discoverable via a live test.
- **Trade-off:** Tests require the server and MongoDB to be running. Not suitable for CI without a test DB.
- **Recommendation:** Separate a `test` DB URI and run `node seed.js` before CI test suite.

### ADR-017 · QA results documented in `/qa/` folder, decisions in `/docs/`
- **Decision:** Raw findings (`findings.json`, `run.log`) stay in `/qa/`. Human-readable test report stays in `/qa/reports/latest.md`. All engineering decisions (including QA findings that influence design) are documented in `/docs/DECISIONS.md`.
- **Rationale:** User directive. Keeps operational data (logs, test outputs) separate from architectural documentation.

### ADR-018 · Security tests are probes, not exploits
- **Decision:** The security phase sends carefully crafted payloads (NoSQL operators, script tags, long strings) but does not attempt destructive actions (dropping collections, DDoS).
- **Rationale:** System is a development instance. Non-destructive probes reveal vulnerabilities without breaking the running server.

### ADR-019 · SDLC plan and companion docs (`plan.md`, `qa-report.md`, `architecture.md`, `changelog.md`)
- **Decision:** Maintain `docs/plan.md` as the working execution roadmap (priorities and phases). Keep `docs/qa-report.md` synchronized with `/qa` outputs and verification runs; `docs/architecture.md` as a concise structural map; `docs/changelog.md` for dated engineering changes. Continue to use `docs/DECISIONS.md` for ADRs (this file).
- **Rationale:** Separates *how we execute* (plan/changelog) from *why we chose X* (ADRs) and *what QA saw* (qa-report), per project charter.

### ADR-020 · Backward-compatible order placement: cart-first with validated payload fallback
- **Decision:** Keep the primary contract: `POST /api/orders` places an order from the authenticated user's server-side cart (ADR-003). Additionally, accept a body payload `{ stall, items: [{ menuItem, quantity }] }` for clients that still operate a local cart, validating items against `FoodItem` to prevent tampering.
- **Rationale:** The current React client maintains a local cart and posts an order payload, while the API's original design is cart-derived. The fallback preserves existing QA coverage and avoids breaking clients during migration.
- **Constraints:** Payload orders must be single-stall, item availability must be enforced, and totals are server-computed from `FoodItem.price`.
- **Follow-up:** Long-term, migrate client to server-side cart endpoints and deprecate payload ordering once the UI is aligned.

---

## 6. Known Technical Debt

| ID | Area | Description | Priority |
|----|------|-------------|----------|
| TD-001 | Schema | `FoodItem` missing `description` field | Medium |
| TD-002 | Schema | `Canteen` missing `description`, `openTime`, `closeTime`, `averageRating` | Medium |
| TD-003 | Schema | Duplicate index on `Canteen.name` | Low (warning only) |
| TD-004 | Security | No HTML sanitization on user-submitted text fields | High |
| TD-005 | Logic | No order state machine transition guard | Medium |
| TD-006 | Auth | No rate limiting on login endpoint | High |
| TD-007 | Auth | No JWT refresh — hard re-login after 1d | Low |
| TD-008 | API | Admin can create orphaned FoodItems without `stallId` | Medium |
| TD-009 | API | No pagination on list endpoints | Medium |
| TD-010 | API | `/api/menu` deprecated route still mounted | Low |
| TD-011 | Infra | Image URLs depend on Unsplash CDN (no owned storage) | Medium |
| TD-012 | Feature | No real-time updates — order tracker is polling-based | Medium |
