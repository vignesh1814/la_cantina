# LaCantina — QA Report

Living document: issues from the QA harness and verification, mapped to fixes and residual risk.

## Latest automated run (from `qa/reports/latest.md`)

- **Date:** 2026-03-29  
- **Result:** 76/76 passed  
- **Server under test:** `http://localhost:5000`

### Issues documented as fixed in that cycle

| Reference | Area | Summary |
|-----------|------|---------|
| ISSUE-01 | Security | Stored XSS mitigation on register `name` (`.escape()`) |
| ISSUE-02 | Orders | Strict order status transitions |
| — | Admin | `stallId` MongoId validation on admin menu create |
| — | DB | Duplicate `Canteen.name` index warning addressed |

### Open / not fully tested (from `qa/knowledge.json`)

| Topic | Risk | Notes |
|-------|------|-------|
| Auth rate limiting | Brute-force | Not covered by destructive tests; treat as production gap |
| Pagination | Scale / DoS-ish payloads | Unbounded lists; acceptable for MVP-scale data only |

### Raw findings snapshot (`qa/logs/findings.json`)

- Latest captured run: **no failing findings** in JSON array (empty = pass).

## Cross-reference

- Execution roadmap and priorities: [`plan.md`](./plan.md)  
- Architectural rationale: [`DECISIONS.md`](./DECISIONS.md)

## Verification log

| When | What | Result |
|------|------|--------|
| 2026-03-30 | Ran `/qa` pipeline (`npm run run:all`) after seeding | Pass (API, logic, security) |
| 2026-03-30 | Ran `npm run report` in `/qa` after fixing report generator | Pass (report written to `qa/reports/latest.md`) |
| 2026-03-30 | Client build (`npm run build`) after functional + branding changes | Pass |

### Notes / assumptions recorded

- QA harness API tests assume a seeded user exists: `student@test.com / Password123`. Seed now creates this explicitly (`server/seed.js`) so `npm run run:all` is repeatable.
