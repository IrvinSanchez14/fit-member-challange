# Tech Spec: Fitness Member Management Mini-MVP

## Endpoint List

### Members

#### `POST /api/members` — Create a member
**Request:**
```json
{
  "first_name": "John",
  "last_name": "Doe",
  "email": "john@example.com",
  "phone": "555-0100"
}
```
**Response (201):**
```json
{
  "id": "uuid",
  "first_name": "John",
  "last_name": "Doe",
  "email": "john@example.com",
  "phone": "555-0100",
  "created_at": "2026-02-27T12:00:00.000Z",
  "updated_at": "2026-02-27T12:00:00.000Z"
}
```
**Errors:** `400` invalid input, `409` duplicate email

#### `GET /api/members?search=query` — List/search members
Returns array of members. The `search` query parameter filters by first name, last name, or email (case-insensitive ILIKE).

**Response (200):**
```json
[{ "id": "uuid", "first_name": "John", ... }]
```

#### `GET /api/members/:id` — Member summary
**Response (200):**
```json
{
  "id": "uuid",
  "first_name": "John",
  "last_name": "Doe",
  "email": "john@example.com",
  "phone": null,
  "created_at": "...",
  "updated_at": "...",
  "active_membership": {
    "id": "uuid",
    "plan_name": "Basic",
    "start_date": "2026-02-27",
    "end_date": "2026-03-29",
    "status": "active"
  },
  "last_check_in": "2026-02-27T14:30:00.000Z",
  "check_in_count_30d": 12
}
```
**Errors:** `404` member not found

### Plans

#### `GET /api/plans` — List active plans
**Response (200):**
```json
[
  { "id": "uuid", "name": "Basic", "price": "29.99", "duration_days": 30 },
  { "id": "uuid", "name": "Premium", "price": "49.99", "duration_days": 30 },
  { "id": "uuid", "name": "Annual", "price": "399.99", "duration_days": 365 }
]
```

### Memberships

#### `POST /api/members/:id/memberships` — Assign a plan
**Request:**
```json
{
  "plan_id": "uuid",
  "start_date": "2026-02-27"
}
```
**Response (201):**
```json
{
  "id": "uuid",
  "member_id": "uuid",
  "plan_id": "uuid",
  "start_date": "2026-02-27",
  "end_date": "2026-03-29",
  "status": "active",
  "cancelled_at": null
}
```
**Errors:** `404` member/plan not found, `409` member already has active membership, `400` inactive plan

#### `PATCH /api/members/:id/memberships/:mid/cancel` — Cancel membership
**Response (200):**
```json
{
  "id": "uuid",
  "status": "cancelled",
  "cancelled_at": "2026-02-27T15:00:00.000Z"
}
```
**Errors:** `404` not found, `400` membership not active

### Check-ins

#### `POST /api/members/:id/check-ins` — Record a check-in
**Response (201):**
```json
{
  "id": "uuid",
  "member_id": "uuid",
  "membership_id": "uuid",
  "checked_in_at": "2026-02-27T14:30:00.000Z"
}
```
**Errors:** `404` member not found, `403` no active membership

---

## Relational Schema

```
┌──────────────┐       ┌──────────────┐
│   members    │       │    plans     │
├──────────────┤       ├──────────────┤
│ id (PK, UUID)│       │ id (PK, UUID)│
│ email (UQ)   │       │ name         │
│ first_name   │       │ description  │
│ last_name    │       │ price        │
│ phone        │       │ duration_days│
│ created_at   │       │ is_active    │
│ updated_at   │       │ created_at   │
└──────┬───────┘       │ updated_at   │
       │               └──────┬───────┘
       │                      │
       │    ┌─────────────────┘
       │    │
┌──────┴────┴──┐
│ memberships  │
├──────────────┤
│ id (PK, UUID)│
│ member_id(FK)│──→ members.id
│ plan_id (FK) │──→ plans.id
│ start_date   │
│ end_date     │
│ cancelled_at │
│ status       │  CHECK ('active','cancelled','expired')
│ created_at   │
│ updated_at   │
└──────┬───────┘
       │
┌──────┴───────┐
│  check_ins   │
├──────────────┤
│ id (PK, UUID)│
│ member_id(FK)│──→ members.id
│membership_id │──→ memberships.id
│ checked_in_at│
└──────────────┘
```

### Constraints
- `members.email` — UNIQUE
- `memberships.status` — CHECK constraint: must be 'active', 'cancelled', or 'expired'
- `plans.price` — CHECK >= 0
- `plans.duration_days` — CHECK > 0
- Foreign keys cascade on delete for members; restrict on delete for plans

### Indexes
| Index | Table | Columns | Type |
|-------|-------|---------|------|
| `idx_members_email` | members | email | UNIQUE |
| `idx_members_name` | members | (first_name, last_name) | B-tree |
| `idx_one_active_membership` | memberships | member_id WHERE status='active' | UNIQUE PARTIAL |
| `idx_memberships_member_id` | memberships | member_id | B-tree |
| `idx_memberships_status` | memberships | status | B-tree |
| `idx_check_ins_member_date` | check_ins | (member_id, checked_in_at DESC) | B-tree |

---

## Business Rules & Validation

| Rule | Enforcement |
|------|-------------|
| Email must be unique per member | DB unique constraint + app-level check |
| A member can have at most one active membership | DB partial unique index + app-level FOR UPDATE check |
| Only active-membership members can check in | App-level query (check active membership exists) |
| Membership end_date = start_date + plan.duration_days | Computed at assignment time |
| Cancelled memberships record a cancellation timestamp | Set `cancelled_at = NOW()` and `status = 'cancelled'` |
| Input validation | Zod schemas on all POST/PATCH endpoints |

---

## Design Decisions & Trade-offs

### Check-in frequency: no daily limit enforced

The current implementation allows multiple check-ins per member per day. This is an intentional design decision:

- **Business context:** In a real fitness environment, a member may visit multiple times in the same day (e.g., a morning gym session and an evening group class). A "check-in" represents a facility entry, not a unique daily visit.
- **Requirements alignment:** The spec requires enforcing *"only members with an active membership can check in"* — it does not specify a frequency limit.
- **Flexibility over assumption:** Restricting to one check-in per day would be a product decision that depends on how the business defines "attendance." Adding a constraint now would couple the system to an assumption that may not hold.
- **If needed later:** A configurable rate-limit (e.g., one per hour or one per day) could be introduced at the service layer without schema changes — the `checked_in_at` timestamp already supports this query.

---

## Concurrency: Preventing Race Conditions

**Problem:** Two concurrent HTTP requests both attempt to assign an active membership to the same member. Without protection, both could succeed — violating the business rule.

**Solution — Two layers of defense:**

### Layer 1: Application-level pessimistic locking
```sql
BEGIN;
  SELECT id FROM members WHERE id = $1 FOR UPDATE;  -- acquires row lock
  SELECT id FROM memberships WHERE member_id = $1 AND status = 'active';
  -- If none found, insert new membership
  INSERT INTO memberships (...) VALUES (...);
COMMIT;
```
The `FOR UPDATE` lock serializes concurrent transactions for the same member. The second request blocks until the first commits, then sees the newly-inserted active membership and returns a `409 Conflict`.

### Layer 2: Database-level partial unique index (safety net)
```sql
CREATE UNIQUE INDEX idx_one_active_membership ON memberships (member_id) WHERE status = 'active';
```
Even if a bug bypasses the application-level check, this index makes it physically impossible to insert a second active membership. PostgreSQL will reject it with a unique constraint violation.

**Why both?** The `FOR UPDATE` lock provides better UX (clean 409 error message). The partial unique index provides correctness guarantee regardless of application-level bugs. Defense in depth.

---

## Security & Reliability

### Security Headers
All responses include security headers via `helmet` middleware:
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `X-XSS-Protection` and others

### CORS
Cross-origin requests are restricted to known origins configured via `CORS_ORIGINS` environment variable (defaults to `http://localhost:5173`). Only `GET`, `POST`, `PATCH`, and `DELETE` methods are allowed.

### Rate Limiting
Global rate limit of 100 requests per minute per IP address using `express-rate-limit`. Returns `429 Too Many Requests` when exceeded.

### Input Validation
- **Body validation:** Zod schemas on all `POST`/`PATCH` endpoints
- **UUID param validation:** All route params (`:id`, `:mid`) are validated as UUIDs before hitting the database. Invalid UUIDs return `400 Bad Request` immediately.

### Health Check
`GET /health` performs a database connectivity check (`SELECT 1`):
- `200 { "status": "ok", "db": "connected" }` — healthy
- `503 { "status": "degraded", "db": "disconnected" }` — DB unreachable

### Graceful Shutdown
The server handles `SIGTERM` and `SIGINT` signals to:
1. Stop accepting new connections
2. Drain in-flight requests
3. Close the database connection pool
4. Exit cleanly (or force-exit after 10s timeout)

This ensures zero dropped requests during container restarts or deployments.

### Request Logging
All HTTP requests are logged via `morgan`:
- **Development:** `dev` format (colored, concise)
- **Production:** `combined` format (Apache-style, machine-parseable)

### Configuration
All secrets and configuration are loaded from environment variables. The application **fails fast** on startup if `DATABASE_URL` is missing — no hardcoded fallback credentials.

---

## "If More Time" Improvements

1. **Membership expiration cron job** — Background job to automatically set `status = 'expired'` when `end_date < NOW()` for active memberships
2. **Pagination** — Add cursor-based pagination to the members list endpoint for large datasets
3. **Audit log** — Record all membership changes (assigned, cancelled, expired) with timestamps and actor info
4. **Authentication & authorization** — JWT-based auth with role-based access (admin vs front-desk staff)
5. **E2E tests with Playwright** — Automated browser tests covering the full member → assign → check-in workflow
6. **Check-in rate limiting** — Prevent duplicate check-ins within a configurable time window (e.g., 1 per hour)
