# EyeROV / IROV Equipment Tracker — Build Plan

Project identifier: `eyerov-equipment-tracker`. Product context and metadata consistently identify EyeROV and IROV Technologies Pvt. Ltd.

## Phase 1 — Repo Skeleton, Naming & Configuration

**Files:** `.env.example`, `backend/package.json`, `backend/tsconfig.json`, `backend/src/config/env.ts`, `frontend/package.json`, `frontend/tsconfig.json`, `frontend/vite.config.ts`, `frontend/index.html`, `frontend/src/types/equipment.ts`.

Define runtime configuration and shared equipment/status/API event contracts. Configure TypeScript strictness and scripts. Keep PostgreSQL as the sole database target; Docker Compose supplies it.

**Gate:** inspect the completed plan; confirm repository layout and configuration contracts before backend implementation.

## Phase 2 — Database & Backend REST API

**Files:** `backend/src/db/pool.ts`, `backend/src/db/schema.sql`, `backend/src/db/seed.sql`, `backend/src/middleware/auth.ts`, `backend/src/middleware/errorHandler.ts`, `backend/src/routes/auth.ts`, `backend/src/routes/equipment.ts`, `backend/src/server.ts`.

PostgreSQL tables: `operators(id uuid primary key, email text unique not null, password_hash text not null, created_at timestamptz not null default now())`; `equipment(id uuid primary key, name text not null, type text not null, status text not null check status in ('available','deployed','maintenance','retired'), created_at timestamptz not null default now(), updated_at timestamptz not null default now())`. Seed one configurable operator, hashing its password at startup; never store plaintext credentials.

API: `GET /api/health`; `POST /api/auth/login` accepts `{email,password}` and returns `{token,operator:{id,email}}`; `GET /api/auth/me` requires bearer JWT; `GET /api/equipment` accepts optional `q,type,status`; `POST /api/equipment` accepts `{name,type,status}`; `PUT /api/equipment/:id` accepts the same fields; `PATCH /api/equipment/:id/status` accepts `{status}`; `DELETE /api/equipment/:id` returns 204. List/read is public; create/update/status/delete require valid bearer JWT. Validate inputs and return structured JSON errors.

**Gate:** type-check backend; apply schema and seed against PostgreSQL; check health, login, protected-route rejection, and authenticated equipment CRUD.

## Phase 3 — Real-Time WebSocket Layer

**Files:** `backend/src/realtime/socket.ts`, updates to `backend/src/server.ts` and `backend/src/routes/equipment.ts`.

Socket.IO events: server emits `equipment:created` and `equipment:updated` with the authoritative equipment object, and `equipment:deleted` with `{id}`. Publish only after successful database commit. Client may emit `equipment:resync`; server replies with `equipment:snapshot` carrying the full current list. Connection state and snapshot resync on each connection/reconnection prevent stale sleeping tabs.

**Gate:** type-check backend; run two independent Socket.IO clients and confirm create/update/delete broadcasts and snapshot resync.

## Phase 4 — Frontend Operator UI & Auth Flow

**Files:** `frontend/src/api/client.ts`, `frontend/src/realtime/socket.ts`, `frontend/src/components/LoginModal.tsx`, `frontend/src/components/EquipmentFormModal.tsx`, `frontend/src/components/EquipmentTable.tsx`, `frontend/src/components/StatusBadge.tsx`, `frontend/src/App.tsx`.

React + Vite operator UI: login gate for write actions, logout/token cleanup, searchable/filterable equipment, add/edit modal, inline status changes, confirmed deletion, live connection pill, and success/error audit toasts. REST is authoritative after reconnect and socket events update every open tab.

**Gate:** frontend production build; review all requested interactions and verify auth/logout behavior.

## Phase 5 — Dockerization, Verification, Docs & Demo Prep

**Files:** `backend/Dockerfile`, `frontend/Dockerfile`, `docker-compose.yml`, `backend/tests/smoke.test.mjs`, `README.md`, `DEMO_SCRIPT.md`.

Compose services: PostgreSQL with persistent named volume and `pg_isready` healthcheck; backend waits for DB health and has `/api/health` healthcheck; frontend serves the built app and proxies `/api` and `/socket.io` to backend. Document exact setup, environment, API, credentials, and demo submission context for `merina.k@eyerov.com`.

**Gate:** run migrations/schema and seed, automated API/auth/CRUD and multi-client WebSocket smoke checks, frontend/backend builds, then cold `docker compose up --build` and service health checks. Fix failures and rerun affected gates before completion.
