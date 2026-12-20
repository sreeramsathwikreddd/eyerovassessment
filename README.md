# EyeROV / IROV Equipment Tracker

`eyerov-equipment-tracker` is an operator inventory app for EyeROV and IROV Technologies Pvt. Ltd. It tracks underwater robotics equipment using a React and TypeScript interface, an Express REST API, PostgreSQL, JWT operator authentication, and live Socket.IO updates.

## Run the full stack

Requirements: Docker Engine with the Compose plugin.

1. Copy `.env.example` to `.env`.
2. Set `POSTGRES_PASSWORD`, `JWT_SECRET` (at least 32 characters), and `OPERATOR_PASSWORD` (at least 12 characters) to private values.
3. Start the services from the repository root:

   ```sh
   docker compose up --build
   ```

4. Open [http://localhost:8080](http://localhost:8080). The first startup creates the PostgreSQL tables, inserts one sample equipment item, and creates the configured operator account. The backend waits until PostgreSQL is healthy; the frontend waits until the backend health endpoint responds. PostgreSQL data persists in the `postgres_data` volume.

The default local account is `operator@eyerov.com` with `demo-operator-password-change-me`; change it in `.env` before use. The configured operator password is bcrypt-hashed on startup and stored as a hash. This is a seeded operator login, not public registration.

Stop with `docker compose down`. Keep data with the default command; `docker compose down -v` removes the database volume and its data.

## Local development

Requirements: Node.js 20+, npm, and a reachable PostgreSQL 16 database. Docker Compose is the simplest way to provide PostgreSQL.

1. Copy `.env.example` to `.env`, then set `DATABASE_URL` to your PostgreSQL connection string and set private values for the operator password and JWT secret. For a local database, use `localhost` as the database host.
2. Install and start the API:

   ```sh
   cd backend
   npm install
   node ./node_modules/tsx/dist/cli.mjs watch src/server.ts
   ```

3. In another terminal install and start the UI:

   ```sh
   cd frontend
   npm install
   node ./node_modules/vite/bin/vite.js --host 0.0.0.0
   ```

4. Open [http://localhost:5173](http://localhost:5173). Vite proxies `/api` and `/socket.io` to the local API on port 3000.

The backend runs the idempotent `backend/src/db/schema.sql` and `seed.sql` files at startup, and upserts the configured operator hash. There is no SQLite fallback; PostgreSQL is the supported database.

## Operator workflow

Browse and filter equipment without signing in. Sign in with the configured operator account to add, edit, change status, or delete equipment. Use the sidebar or top-right account control to sign out. Status and equipment changes are persisted through the API, then broadcast to connected tabs after the database operation succeeds. When a tab reconnects after sleeping or losing its network connection, it requests a full authoritative snapshot.

Statuses are `available`, `deployed`, `maintenance`, and `retired`. Search matches equipment name, type, and ID; filters can narrow by type and status.

## API

All JSON errors use `{ "error": { "code": "...", "message": "..." } }`.

| Method | Path | Access | Result |
|---|---|---|---|
| `GET` | `/api/health` | Public | Service and database health |
| `POST` | `/api/auth/login` | Public | `{email,password}` → signed JWT and operator |
| `GET` | `/api/auth/me` | Bearer JWT | Current operator |
| `GET` | `/api/equipment?q=&type=&status=` | Public | `{equipment:[...]}` |
| `POST` | `/api/equipment` | Bearer JWT | `{name,type,status}` → created item |
| `PUT` | `/api/equipment/:id` | Bearer JWT | Full `{name,type,status}` update |
| `PATCH` | `/api/equipment/:id/status` | Bearer JWT | `{status}` update |
| `DELETE` | `/api/equipment/:id` | Bearer JWT | `204 No Content` |

Each equipment item has `id`, `name`, `type`, `status`, `created_at`, and `updated_at`. Socket.IO broadcasts `equipment:created` and `equipment:updated` with the equipment object, and `equipment:deleted` with `{id}`. Clients emit `equipment:resync` and receive `equipment:snapshot` with the authoritative list.

## Verification

With the stack running, install backend dependencies and run the integration smoke check:

```sh
cd backend
npm install
node tests/smoke.test.mjs
```

The smoke check verifies health, protected writes, login, identity, status validation, create/edit/status/delete, reconnect snapshots, and broadcasts to two independent clients. To avoid shell path parsing issues on Windows when the repository path contains `&`, run the build tools directly from each package directory:

```sh
cd backend
node ./node_modules/typescript/bin/tsc -p tsconfig.json
cd ../frontend
node ./node_modules/typescript/bin/tsc -b
node ./node_modules/vite/bin/vite.js build
```

## Project contents

- `PLAN.md` — five-phase implementation and verification plan
- `backend/` — PostgreSQL-backed API and realtime server
- `frontend/` — responsive operator inventory application
- `docker-compose.yml` — PostgreSQL, API, and frontend services
- `DEMO_SCRIPT.md` — short guided submission demonstration
