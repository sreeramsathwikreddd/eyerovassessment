# EyeROV / IROV Equipment Tracker — 2–3 Minute Demo

**Submission context:** EyeROV / IROV Technologies Pvt. Ltd. equipment operations assessment. Intended submission contact: `merina.k@eyerov.com`.

## Before recording

- Start the app with `docker compose up --build` and wait for the health checks.
- Open the app in two browser tabs. Keep the seeded operator credentials from `.env` available.
- Start with the equipment overview visible in both tabs.

## Demo (about 2½ minutes)

1. **0:00–0:25 — Overview.** Point out the fleet totals, available/deployed/maintenance counts, equipment inventory, and live sync indicator. Mention the read-only view can be browsed before signing in.
2. **0:25–0:50 — Find equipment.** Search for an item by name, then open Filters and narrow the inventory by equipment type or status.
3. **0:50–1:20 — Add equipment and show live sync.** Sign in with the configured operator account. Click **Add equipment**, enter a sample such as `ROV-07 Coastal Survey`, type `ROV`, and status `Available`. Save it and show it appear in both tabs without refreshing.
4. **1:20–1:50 — Update an item.** Change the new item’s status to **Deployed** from the table. Show the status and summary count update in both tabs. Open the row menu, choose **Edit item**, and adjust its name or type.
5. **1:50–2:15 — Remove the demo item.** Use the row menu and delete confirmation. Show the item disappear from both tabs and the total count decrease.
6. **2:15–2:35 — Auth and recovery.** Sign out and show write actions return to sign-in while inventory remains readable. Briefly point out the live connection pill; reconnecting tabs automatically fetch a fresh server snapshot.

## Close

Summarize: PostgreSQL-backed equipment CRUD, protected operator writes, validated statuses, and database-confirmed live updates across tabs. Stop the local demo when finished. Share the repository and this checklist with the assessment submission to `merina.k@eyerov.com`.
