# Changes in this revision

## Connection fixes
- **Role dashboards were unreachable**: navbar linked to `/role/:role` but no route existed. Added `/role/:role` (pages/roles/RoleDashboard.jsx); roles without a page (warehouse) fall back to `/dashboard`.
- **Live dashboard moved to `/dashboard`**; `/` is now the public landing page. Login/register redirect to the user's dashboard.
- **api/batches.js**: `spoilageRisk` mixed `??` with a ternary (operator-precedence bug) and could return NaN. Rewritten; also reads the backend's cached `latestFreshnessScore / latestShelfLifeDays / latestSpoilageProbability`.
- **Silent mock fallbacks removed** (api/recommendations.js, api/traceability.js): backend failures used to show fake data (even invented 50% freshness / 20% risk). They now surface an error message; unanalyzed batches show "Not analyzed yet".
- **Ops Agent**: chat was hard-coded mock replies and `backend/src/routes/agent.routes.js` + `agent.controller.js` were empty and never mounted. Added `POST /api/agent/query` (answers from real batch data, no invented numbers), mounted in `app.js`, wired from `ChatWindow`.
- **Language switcher** in the navbar was a dead button; now uses the existing `LanguageSwitcher`.
- **backend/.env.example**: added `JWT_SECRET`, `JWT_EXPIRES_IN`, `AI_SERVICE_TIMEOUT_MS` (code otherwise falls back to a public default secret).

## Verified OK (no change needed)
Every frontend API path matches an Express route; Node→Python form fields (`batch_id, produce, quantity_kg, images, harvest_age_days, ... local_market`) match FastAPI `/analyze-batch`; all relative imports/named exports resolve; all backend files pass `node --check`.

## Design
- Tailwind tokens, fonts (Newsreader / DM Sans / Roboto Mono) and colors moved to the design palette (olive #485C11, sage #8E9C78, lime #E0EAC6, sand #C9B898). Old greens remapped across components.
- New `pages/Landing.jsx` following the Desktop/Tablet/Mobile design; new light AppShell header with mobile menu.

## Not changed (worth knowing)
- Backend routes other than `/auth/me` are not protected by the JWT middleware, and the app shell has no login guard. Add `authenticate` to routers if you need real access control.
- `pages/roles/*` still contain hard-coded demo numbers.
- `frontend/dist` is stale; run `npm install && npm run build`.
