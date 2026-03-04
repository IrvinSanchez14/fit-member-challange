# Fitness Member Management — Mini-MVP

A full-stack member management system for a fitness business. Built with Express + TypeScript (backend), React + TypeScript + Vite (frontend), and PostgreSQL.

## Prerequisites

- **Docker** and **Docker Compose** (Docker Desktop or equivalent)
- **Node.js 20+** (only needed if running tests outside Docker)

## Quick Start

```bash
# 1. Clone the repository
git clone <repo-url>
cd fitness-member-mgmt

# 2. Set up environment variables
cp .env.example .env

# 3. Start all services (DB + API + Frontend)
docker compose up --build

# This will:
#   - Start PostgreSQL on port 5432
#   - Run database migrations and seed data
#   - Start the API server on port 3000
#   - Start the frontend dev server on port 5173
```

Open **http://localhost:5173** in your browser.

## Services

| Service  | URL                    | Description                       |
|----------|------------------------|-----------------------------------|
| Frontend | http://localhost:5173   | React + Vite dev server           |
| API      | http://localhost:3000   | Express REST API                  |
| Database | localhost:5432          | PostgreSQL 16                     |

## Running Tests

Tests require a running PostgreSQL instance (the Docker Compose DB works).

```bash
# Option A: Run tests locally (with DB container running)
cd backend
npm install
npm test

# Option B: Run tests inside the API container
docker compose exec api npx vitest run
```

## Project Structure

```
fitness-member-mgmt/
├── docker-compose.yml          # All services: DB + API + Frontend
├── docs/
│   ├── TECH_SPEC.md            # API spec, schema, business rules
│   └── solution-diagram.png    # Architecture + AWS deployment diagram
├── backend/
│   ├── src/                    # Express app (routes, controllers, services)
│   ├── migrations/             # Knex database migrations
│   ├── seeds/                  # Seed data (membership plans)
│   └── tests/                  # Vitest integration tests
└── frontend/
    └── src/                    # React app (pages, components, API client)
```

## Tech Stack

- **Backend:** Node.js + Express + TypeScript + Knex.js
- **Frontend:** React + TypeScript + Vite + Tailwind CSS
- **Database:** PostgreSQL 16 with migrations via Knex
- **Validation:** Zod
- **Testing:** Vitest
- **Containerization:** Docker Compose

## Key Features

- Create, list, and search members (by name or email)
- View member profile with active membership, last check-in, and 30-day check-in count
- Assign membership plans with automatic end-date calculation
- Cancel memberships with effective date tracking
- Check-in enforcement: only members with active memberships can check in
- **Concurrency-safe:** Partial unique index + `SELECT ... FOR UPDATE` prevents double active memberships
- **Security hardened:** Helmet headers, restricted CORS, rate limiting, UUID param validation
- **Production-ready:** Graceful shutdown, deep health check (DB ping), request logging (morgan)

## Seed Data

Three membership plans are seeded automatically:

| Plan    | Price     | Duration |
|---------|-----------|----------|
| Basic   | $29.99    | 30 days  |
| Premium | $49.99    | 30 days  |
| Annual  | $399.99   | 365 days |

## Stopping

```bash
docker compose down          # Stop services
docker compose down -v       # Stop services + delete database volume
```
